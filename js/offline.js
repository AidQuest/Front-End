/* file:// is already local. On localhost, cache the application after the first successful visit. */
if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
  navigator.serviceWorker.register('./sw.js').catch(()=>{});
}
