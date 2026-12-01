import { pipeline } from 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2/+esm';
let asr, key;
self.onmessage = async ({ data }) => {
  try {
    const k = data.model + data.device;
    if (key !== k) {
      const gpu = data.device === 'webgpu';
      asr = await pipeline('automatic-speech-recognition', data.model, {
        device: data.device,
        dtype: gpu ? { encoder_model: 'fp32', decoder_model_merged: 'q4' } : 'q8',
        progress_callback: p => self.postMessage({ type: 'load', p })
      });
      key = k;
    }
    self.postMessage({ type: 'status', t: 'Mentranskrip…' });
    const out = await asr(data.audio, {
      language: 'indonesian', task: 'transcribe',
      chunk_length_s: 30, stride_length_s: 5, return_timestamps: true
    });
    self.postMessage({ type: 'done', chunks: out.chunks || [{ timestamp: [0, 0], text: out.text }] });
  } catch (e) { self.postMessage({ type: 'error', m: String(e) }); }
};
