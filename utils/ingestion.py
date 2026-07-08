from youtube_transcript_api import YouTubeTranscriptApi, TranscriptsDisabled


def get_transcript(video_id , text):

  api = YouTubeTranscriptApi()

  try : 
    transcript_list = api.fetch(video_id , languages = [text])
    transcript = " ".join(i.text for i in transcript_list)
    return transcript

  except TranscriptsDisabled:
    print("Not avaiable") 