const heartButton = document.getElementById('heartButton');
const startLabel = heartButton.textContent;
let heartInterval = null;

function createHeart() {
  if (document.hidden) return;

  const heart = document.createElement('img');
  heart.src = 'logo.webp';  
  heart.className = 'heart';
  heart.alt = '';
  heart.style.animationDuration = (3 + Math.random() * 2) + 's'; 
  const size = 20 + Math.random() * 30;
  const horizontalSpace = Math.max(0, window.innerWidth - size);
  heart.style.left = Math.random() * horizontalSpace + 'px';
  heart.style.width = size + 'px';
  heart.style.height = size + 'px';

  document.body.appendChild(heart);

  setTimeout(() => {
    heart.remove();
  }, 5000);
}

function toggleHearts() {
  if (heartInterval !== null) {
    clearInterval(heartInterval);
    heartInterval = null;
    heartButton.textContent = startLabel;
    return;
  }

  heartInterval = setInterval(createHeart, 150);
  heartButton.textContent = 'Parar de soltar corações';
}

heartButton.addEventListener('click', toggleHearts);
