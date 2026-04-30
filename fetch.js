/* eslint-disable */
fetch('https://web-app.halo-minnatulhuda.workers.dev/api/siswa')
  .then(r => r.json())
  .then(data => console.log(JSON.stringify(data.slice(0, 5), null, 2)))
  .catch(console.error);
