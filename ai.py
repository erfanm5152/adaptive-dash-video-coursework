import os
import requests
from textblob import TextBlob


# این تابع نسبت به مدل سریعتر و دقیقتر است.
def analyze_sentiment(comment):
    analysis = TextBlob(comment)
    polarity = analysis.sentiment.polarity
    print(polarity)
    if polarity > 0:
        return "Positive"
    elif polarity < 0:
        return "Negative"
    else:
        return "Neutral"


class LlamaAnalyzer:
    # openlm-research/open_llama_3b
    # EleutherAI/gpt-neo-2.7B
    # TinyLlama/TinyLlama-1.1B-Chat-v1.0
    # استفاده از مدل اصلی، پولی بود و اینکه این مدل ها هم نسخه های کوچکتری هستند که دقیق عمل نمیکنند و کند هستند.
    def __init__(self, api_token, model_name="TinyLlama/TinyLlama-1.1B-Chat-v1.0"):
        self.api_url = f"https://api-inference.huggingface.co/models/{model_name}"
        self.headers = {"Authorization": f"Bearer {api_token}"}

    def generate_response(self, prompt, max_length=500):
        payload = {
            "inputs": prompt,
            "parameters": {"max_length": max_length}
        }
        response = requests.post(self.api_url, headers=self.headers, json=payload, timeout=12)
        # print(response.json())
        return response.json()[0]['generated_text']

    def analyze_sentiment(self, comment):
        prompt = f"""Analyze the sentiment of the following comment. Respond with either "Positive", "Negative", or "Neutral".
Comment: "{comment}"
Sentiment:"""
        response = self.generate_response(prompt)
        if 'positive' in response.split("Sentiment:")[-1].strip().lower():
            return 'Positive'
        elif 'negative' in response.split("Sentiment:")[-1].strip().lower():
            return 'Negative'
        else:
            return 'Neutral'

    def summarize_movie(self, title, description, year='', gener=''):
        prompt = f"""Summarize the following movie in 3-4 (MUST NOT exceed 100 word) sentences, highlighting its main plot, genre, and key themes:
Movie: {title}
Description: {description}
Year: {year}
Gener: {gener}
Summary:"""
        try:
            response = self.generate_response(prompt, max_length=500)
            return response.split("Summary:")[-1].strip()
        except (KeyError, ConnectionError, Exception):
            return "Can not connect to AI."


# استفاده از کلاس
api_token = os.environ.get("HF_TOKEN", "")
# analyzer = LlamaAnalyzer(api_token)

# comment = "this film is good"
# sentiment = analyzer.analyze_sentiment(comment)
# print(analyze_sentiment(comment))
#
# movie_title = "Inception"
# movie_description = "A thief who enters the dreams of others to steal secrets from their subconscious is offered a " \
#                     "chance to regain his old life as payment for a task considered to be impossible: \"inception\", " \
#                     "the implantation of another person's idea into a target's subconscious."
# summary = analyzer.summarize_movie(movie_title, movie_description)
# print(f"Movie Summary: {summary}")
