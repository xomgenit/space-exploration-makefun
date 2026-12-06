// Keyboard and mouse, translated into plain flags the world understands.
// WASD/arrows fly, Space scans, E explores, M map, J journal, Enter confirms.

export function createInput(canvas, onAction) {
  const keys = { left: false, right: false, thrust: false };
  const mouse = { x: 0, y: 0, clicked: false };

  function setKey(code, down) {
    if (code === 'ArrowLeft' || code === 'KeyA') keys.left = down;
    if (code === 'ArrowRight' || code === 'KeyD') keys.right = down;
    if (code === 'ArrowUp' || code === 'KeyW') keys.thrust = down;
  }

  window.addEventListener('keydown', (e) => {
    setKey(e.code, true);
    if (e.code === 'Space') { e.preventDefault(); onAction('scan'); }
    if (e.code === 'KeyE') onAction('explore');
    if (e.code === 'KeyM') onAction('map');
    if (e.code === 'KeyJ') onAction('journal');
    if (e.code === 'Enter') onAction('confirm');
    if (e.code === 'KeyR') onAction('restart');
    if (e.code.startsWith('Digit')) onAction('digit:' + e.code.slice(5));
  });
  window.addEventListener('keyup', (e) => setKey(e.code, false));

  canvas.addEventListener('pointermove', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) * (1280 / r.width);
    mouse.y = (e.clientY - r.top) * (720 / r.height);
  });
  canvas.addEventListener('pointerdown', (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) * (1280 / r.width);
    mouse.y = (e.clientY - r.top) * (720 / r.height);
    mouse.clicked = true;
    onAction('click');
  });

  return { keys, mouse };
}
