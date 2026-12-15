import ffmpeg
import os


def convert_to_dash(input_file, output_dir):
    os.makedirs(output_dir, exist_ok=True)
    base_name = os.path.splitext(os.path.basename(input_file))[0]

    qualities = [
        {'size': '426x240', 'bitrate': '400k'},  # 240p
        {'size': '854x480', 'bitrate': '1400k'},  # 480p
        {'size': '1280x720', 'bitrate': '2800k'},  # 720p
    ]

    video_streams = []
    audio_stream = ffmpeg.input(input_file).audio

    for quality in qualities:
        output_file = f"{output_dir}/{base_name}_{quality['size']}.mp4"
        stream = ffmpeg.input(input_file)
        stream = ffmpeg.filter(stream, 'scale', size=quality['size'])
        stream = ffmpeg.output(stream, audio_stream, output_file,
                               vcodec='libx264',
                               acodec='aac',
                               video_bitrate=quality['bitrate'],
                               audio_bitrate='128k')
        try:
            ffmpeg.run(stream)
        except ffmpeg.Error as e:
            print(f"Error processing {output_file}: {e}")
            if e.stderr:
                print(e.stderr.decode('utf-8'))
            continue
        video_streams.append(ffmpeg.input(output_file))

    dash_file = f"{output_dir}/{base_name}.mpd"
    try:
        stream = ffmpeg.output(*video_streams, dash_file,
                               format='dash',
                               use_template=1,
                               use_timeline=1,
                               segment_time=4,
                               adaptation_sets="id=0,streams=v id=1,streams=a")
        ffmpeg.run(stream)
    except ffmpeg.Error as e:
        print(f"Error creating DASH manifest: {e}")
        if e.stderr:
            print(e.stderr.decode('utf-8'))


