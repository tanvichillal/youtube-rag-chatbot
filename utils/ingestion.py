from youtube_transcript_api import YouTubeTranscriptApi, TranscriptsDisabled, NoTranscriptFound
from urllib.parse import urlparse, parse_qs

def extract_video_id(url):
  parsed_url = urlparse(url)
  query = parse_qs(parsed_url.query)
  video_id = query.get("v")

  if video_id:
    return video_id[0]
  
  return None


def get_transcript(video_id, language=None):
  api = YouTubeTranscriptApi()

  try:
    transcript_list = api.list(video_id)

    if language:
      try:
        transcript = transcript_list.find_transcript([language])
      except NoTranscriptFound:
        # requested language not available — fall back to whatever exists
        transcript = next(iter(transcript_list))
    else:
      # no language given — auto-detect: just take the first available transcript
      transcript = next(iter(transcript_list))

    fetched = transcript.fetch()
    return " ".join(snippet.text for snippet in fetched)

  except TranscriptsDisabled:
    print("Not available")
    return None