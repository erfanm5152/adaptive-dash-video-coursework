# Adaptive Video Streaming Coursework

A multimedia course application with MPEG-DASH playback and a Flask/SQLite API for comments. The included six-second synthetic pattern is a local clip with two H.264 video representations.

## Run the demo

```bash
python -m pip install -r requirements.txt
python app.py
```

Open `http://127.0.0.1:5000` and select **Adaptive Streaming Test Pattern**. The browser loads dash.js and requests the manifest and initialization/media segments from the Flask application. The player exposes **Auto**, **90p** and **180p** quality options for the included clip. SQLite creates the comment store locally. [Manifest](static/demo/manifest.mpd)

![Actual application catalog with the thumbnail for the six-second test clip](docs/catalog.png)

| Representation | Resolution | Manifest bandwidth |
| --- | --- | ---: |
| 90p | 160 × 90 | 96 kb/s |
| 180p | 320 × 180 | 240 kb/s |

## Read the segment timeline

Both video qualities use three aligned two-second media segments. In the manifest, the timeline's `d="24576"` divided by the `timescale="12288"` gives two seconds per segment. The `r="2"` repeats that duration twice after the first segment, and `startNumber="1"` sets the first file number. Each quality has its own initialization segment. A media filename such as `chunk-stream1-00002.m4s` identifies representation 1 at presentation time 2–4 seconds.

![Manifest-derived timing diagram for the six-second clip, with initialization files and aligned two-second segments at both resolutions](docs/segment-timeline.png)

Use the browser Network panel to inspect the manifest and `.m4s` requests. The two quality tracks share the same time boundaries, so a segment number identifies the same slice of the clip in either track. The exact request sequence depends on the player and the selected quality. [Local DASH manifest and segments](static/demo/)

## Player and comment example

![Actual DASH player paused on a decoded video frame and showing the saved test comment](docs/dash-player.png)

The capture shows a decoded 180p frame at about 1.5 seconds. The comment “The video is clear and the playback is excellent” was stored and returned by the app with **Positive** sentiment. The optional model-generated description requires `HF_TOKEN`. Without a token, the page displays the bundled description.
