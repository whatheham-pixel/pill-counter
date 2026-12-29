// Android 11 and later hide other apps unless they are asked for by name: without this, 拍照 finds no camera app and nothing opens.
const { withAndroidManifest } = require('expo/config-plugins');
module.exports = config => withAndroidManifest(config, c => {
  const m = c.modResults.manifest, q = (m.queries ??= []); if (!q.length) q.push({});
  (q[0].intent ??= []).push({ action: [{ $: { 'android:name': 'android.media.action.IMAGE_CAPTURE' } }] });
  return c;
});
