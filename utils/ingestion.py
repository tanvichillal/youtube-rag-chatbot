from youtube_transcript_api import YouTubeTranscriptApi, TranscriptsDisabled
from urllib.parse import urlparse , parse_qs

def extract_video_id(url) :
  parsed_url = urlparse(url)
  query = parse_qs(parsed_url.query)
  video_id = query.get("v")

  if video_id:
    return video_id[0]
  
  return None


def get_transcript(video_id , text):

  api = YouTubeTranscriptApi()

  try : 
    transcript_list = api.fetch(video_id , languages = [text])
    transcript = " ".join(i.text for i in transcript_list)
    return transcript

  except TranscriptsDisabled:
    print("Not avaiable") 