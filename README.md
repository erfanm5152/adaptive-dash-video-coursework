# Adaptive Video Streaming Coursework

A multimedia course web application with MPEG-DASH playback, a Flask/SQLite comments API, and TextBlob sentiment for comments. The included six-second synthetic test clip has two bitrate representations. The original player and comment controls operate on the local demo.

```powershell
python -m pip install -r requirements.txt
python app.py
```

Open the local Flask URL and select the test pattern. The comment database is initialized locally. The video page can also request a model-generated description when `HF_TOKEN` is configured. Its built-in description is used by default.

![Synthetic clip used for the included DASH manifests](static/demo/thumbnail.jpg)
