from datetime import datetime

from flask import Flask, abort, render_template, request, jsonify
from flask_sqlalchemy import SQLAlchemy

from ai import api_token, LlamaAnalyzer, analyze_sentiment

app = Flask(__name__, static_folder='static', template_folder='templates')
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///comments.db'
db = SQLAlchemy(app)
analyzer = LlamaAnalyzer(api_token) if api_token else None
films = {
    3: {
        "title": "Adaptive Streaming Test Pattern",
        "year": "Coursework demo",
        "genre": "Test pattern",
        "duration": "6 seconds",
        "type": "Local MPEG-DASH",
        "summary": "A synthetic test pattern with two adaptive bitrate representations.",
    },
}


class Comment(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    video_id = db.Column(db.Integer, nullable=False)
    content = db.Column(db.Text, nullable=False)
    timestamp = db.Column(db.DateTime, default=datetime.utcnow)
    sentiment = db.Column(db.Text, primary_key=False)

    def __repr__(self):
        return f'<Comment {self.id}>'


with app.app_context():
    db.create_all()


@app.route('/video', methods=['GET'])
def video():
    video_id = request.args.get("id", type=int)
    if video_id not in films:
        abort(404)
    film = films[video_id]
    movie_summary = film["summary"]
    if analyzer is not None:
        try:
            movie_summary = analyzer.summarize_movie(
                film["title"], film["summary"], film["year"], film["genre"]
            ) or movie_summary
        except (ValueError, OSError, KeyError, IndexError):
            app.logger.info("Using the local description because the inference endpoint was unavailable.")
    return render_template('video.html', movie_summary=movie_summary)


@app.route('/add_comment', methods=['POST'])
def add_comment():
    data = request.json
    video_id = data.get('video_id')
    content = data.get('content')
    sentiment = analyze_sentiment(content)
    timestamp = datetime.utcnow()

    if not video_id or not content:
        return jsonify({'error': 'Missing video_id or content'}), 400

    new_comment = Comment(video_id=video_id, content=content, sentiment=sentiment, timestamp=timestamp)
    db.session.add(new_comment)
    db.session.commit()

    return jsonify({'id': new_comment.id, 'content': new_comment.content, 'timestamp': new_comment.timestamp,
                    'sentiment': new_comment.sentiment}), 201


@app.route('/get_comments/<int:video_id>', methods=['GET'])
def get_comments(video_id):
    comments = Comment.query.filter_by(video_id=video_id).order_by(Comment.timestamp.desc()).all()
    return jsonify(
        [{'id': c.id, 'content': c.content, 'timestamp': c.timestamp, 'sentiment': c.sentiment} for c in comments])


@app.route('/get_comments_number/<int:video_id>', methods=['GET'])
def get_comments_number(video_id):
    number = len(Comment.query.filter_by(video_id=video_id).all())
    return jsonify({'number': number})


@app.route('/')
def index():
    return render_template('index.html')


if __name__ == '__main__':
    app.run()
