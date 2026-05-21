export async function encodeWebmToWav(blob: Blob): Promise<Blob> {
  const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
  const arrayBuffer = await blob.arrayBuffer();
  
  // 1. Decode the audio data (WebM/MP4) into a raw AudioBuffer
  const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);

  const numOfChannels = audioBuffer.numberOfChannels;
  const sampleRate = audioBuffer.sampleRate;
  const length = audioBuffer.length * numOfChannels * 2 + 44;
  const buffer = new ArrayBuffer(length);
  const view = new DataView(buffer);

  let pos = 0;

  function setUint16(data: number) {
    view.setUint16(pos, data, true);
    pos += 2;
  }

  function setUint32(data: number) {
    view.setUint32(pos, data, true);
    pos += 4;
  }

  // 2. Write WAV Header
  // "RIFF"
  setUint32(0x46464952);
  // file length
  setUint32(length - 8);
  // "WAVE"
  setUint32(0x45564157);
  // "fmt "
  setUint32(0x20746d66);
  // format chunk length
  setUint32(16);
  // sample format (raw PCM)
  setUint16(1);
  // channel count
  setUint16(numOfChannels);
  // sample rate
  setUint32(sampleRate);
  // byte rate (sample rate * block align)
  setUint32(sampleRate * 2 * numOfChannels);
  // block align (channel count * bytes per sample)
  setUint16(numOfChannels * 2);
  // bits per sample (16)
  setUint16(16);
  // "data"
  setUint32(0x61746164);
  // data chunk length
  setUint32(length - pos - 4);

  // 3. Write interleaved PCM Data
  const channels = [];
  for (let i = 0; i < numOfChannels; i++) {
    channels.push(audioBuffer.getChannelData(i));
  }

  let offset = 0;
  while (pos < length) {
    for (let i = 0; i < numOfChannels; i++) {
      let sample = Math.max(-1, Math.min(1, channels[i][offset])); // clamp
      sample = sample < 0 ? sample * 0x8000 : sample * 0x7FFF; // scale to 16-bit integer
      view.setInt16(pos, sample, true);
      pos += 2;
    }
    offset++;
  }

  return new Blob([buffer], { type: "audio/wav" });
}