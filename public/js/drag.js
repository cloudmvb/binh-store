/**
 * Drag-to-scroll carousel and assembly mini-game interactions.
 */

class DragScroll {
  constructor(element) {
    if (!element) return;
    this.el = element;
    this.isDown = false;
    this.startX = 0;
    this.scrollLeft = 0;
    this.hasMoved = false;
    this.init();
  }

  init() {
    this.el.style.cursor = 'grab';
    this.el.style.userSelect = 'none';

    this.el.addEventListener('mousedown', event => {
      this.isDown = true;
      this.hasMoved = false;
      this.el.classList.add('grabbing');
      this.el.style.cursor = 'grabbing';
      this.startX = event.pageX - this.el.offsetLeft;
      this.scrollLeft = this.el.scrollLeft;
    });

    this.el.addEventListener('mouseleave', () => {
      if (!this.isDown) return;
      this.isDown = false;
      this.el.classList.remove('grabbing');
      this.el.style.cursor = 'grab';
    });

    this.el.addEventListener('mouseup', () => {
      this.isDown = false;
      this.el.classList.remove('grabbing');
      this.el.style.cursor = 'grab';
    });

    this.el.addEventListener('mousemove', event => {
      if (!this.isDown) return;
      event.preventDefault();
      const x = event.pageX - this.el.offsetLeft;
      const walk = (x - this.startX) * 1.8;
      if (Math.abs(walk) > 5) this.hasMoved = true;
      this.el.scrollLeft = this.scrollLeft - walk;
    });

    this.el.addEventListener('click', event => {
      if (!this.hasMoved) return;
      event.preventDefault();
      event.stopPropagation();
    }, true);
  }
}

class AssemblyMiniGame {
  constructor(containerId = 'assembly-minigame') {
    this.container = document.getElementById(containerId);
    if (!this.container) return;

    this.pieces = this.container.querySelectorAll('.puzzle-piece');
    this.slots = this.container.querySelectorAll('.puzzle-slot');
    this.banner = this.container.querySelector('.minigame-success-banner');
    this.resetBtn = this.container.querySelector('.minigame-reset-btn');
    this.hintBtn = this.container.querySelector('.minigame-hint-btn');
    this.rotateBtn = this.container.querySelector('.minigame-rotate-btn');
    this.status = this.container.querySelector('[data-game-status]');
    this.progressText = this.container.querySelector('[data-game-progress]');
    this.timerText = this.container.querySelector('[data-game-timer]');
    this.movesText = this.container.querySelector('[data-game-moves]');
    this.progressBar = this.container.querySelector('.minigame-progress-bar');
    this.progressTrack = this.container.querySelector('.minigame-progress-track');
    this.totalSlots = this.slots.length;
    this.matchedCount = 0;
    this.moves = 0;
    this.elapsedSeconds = 0;
    this.timer = null;
    this.selectedShape = null;
    this.pieceRotations = new Map();
    this.requiredRotations = new Map();
    this.completedShapes = new Set();

    this.init();
    this.resetGame();
  }

  isEnglish() {
    return document.documentElement.lang === 'en';
  }

  text(vietnamese, english) {
    return this.isEnglish() ? english : vietnamese;
  }

  setStatus(vietnamese, english) {
    if (this.status) this.status.textContent = this.text(vietnamese, english);
  }

  startTimer() {
    if (this.timer) return;
    this.timer = window.setInterval(() => {
      this.elapsedSeconds++;
      this.updateStats();
    }, 1000);
  }

  updateStats() {
    if (this.progressText) {
      this.progressText.textContent = this.text(
        `${this.matchedCount} / ${this.totalSlots} mảnh ghép`,
        `${this.matchedCount} / ${this.totalSlots} pieces`
      );
    }
    if (this.timerText) {
      const minutes = String(Math.floor(this.elapsedSeconds / 60)).padStart(2, '0');
      const seconds = String(this.elapsedSeconds % 60).padStart(2, '0');
      this.timerText.textContent = `${minutes}:${seconds}`;
    }
    if (this.movesText) this.movesText.textContent = String(this.moves);
    if (this.progressBar) {
      this.progressBar.style.width = `${this.totalSlots ? (this.matchedCount / this.totalSlots) * 100 : 0}%`;
    }
    if (this.progressTrack) {
      this.progressTrack.setAttribute('aria-valuemax', String(this.totalSlots));
      this.progressTrack.setAttribute('aria-valuenow', String(this.matchedCount));
    }
    if (this.rotateBtn) this.rotateBtn.disabled = !this.selectedShape || this.matchedCount === this.totalSlots;
  }

  init() {
    this.pieces.forEach(piece => {
      piece.setAttribute('draggable', 'true');
      piece.addEventListener('click', () => this.selectPiece(piece));
      piece.addEventListener('keydown', event => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        this.selectPiece(piece);
      });

      piece.addEventListener('dragstart', event => {
        const shape = piece.getAttribute('data-shape');
        this.startTimer();
        event.dataTransfer.setData('text/plain', shape);
        piece.style.opacity = '0.5';
        this.selectPiece(piece);
      });
      piece.addEventListener('dragend', () => {
        piece.style.opacity = '1';
      });
    });

    this.slots.forEach(slot => {
      slot.setAttribute('role', 'button');
      slot.setAttribute('tabindex', '0');
      slot.addEventListener('dragover', event => {
        event.preventDefault();
        if (!slot.classList.contains('filled')) slot.classList.add('highlight');
      });
      slot.addEventListener('dragleave', () => slot.classList.remove('highlight'));
      slot.addEventListener('drop', event => {
        event.preventDefault();
        slot.classList.remove('highlight');
        this.tryPlace(slot, event.dataTransfer.getData('text/plain'));
      });
      slot.addEventListener('click', () => this.placeSelected(slot));
      slot.addEventListener('keydown', event => {
        if (event.key !== 'Enter' && event.key !== ' ') return;
        event.preventDefault();
        this.placeSelected(slot);
      });
    });

    if (this.resetBtn) this.resetBtn.addEventListener('click', () => this.resetGame());
    if (this.hintBtn) this.hintBtn.addEventListener('click', () => this.showHint());
    if (this.rotateBtn) this.rotateBtn.addEventListener('click', () => this.rotateSelectedPiece());
  }

  selectPiece(piece) {
    if (piece.style.display === 'none') return;
    this.startTimer();
    this.selectedShape = piece.getAttribute('data-shape');
    this.pieces.forEach(item => item.classList.toggle('selected', item === piece));
    this.updateStats();
    this.setStatus(
      `Đã chọn ${this.getShapeName(this.selectedShape, false)} · hướng hiện tại ${this.pieceRotations.get(this.selectedShape)}°. Xoay cho khớp mũi tên trong ô rồi lắp đúng trình tự.`,
      `Selected ${this.getShapeName(this.selectedShape, true)} · current angle ${this.pieceRotations.get(this.selectedShape)}°. Match the slot arrow and follow the assembly order.`
    );
  }

  placeSelected(slot) {
    if (!this.selectedShape) {
      this.setStatus(
        'Trước tiên, hãy chọn một mảnh ghép ở khay.',
        'Select a piece from the tray first.'
      );
      return;
    }
    this.tryPlace(slot, this.selectedShape);
  }

  tryPlace(slot, shape) {
    if (!shape) return;
    if (slot.classList.contains('filled')) {
      this.setStatus(
        'Ô này đã được lắp. Hãy chọn một ô còn trống.',
        'That slot is already filled. Choose an empty slot.'
      );
      return;
    }

    this.startTimer();
    this.moves++;
    const requiredShape = slot.dataset.requires;
    if (requiredShape && !this.completedShapes.has(requiredShape)) {
      this.updateStats();
      this.setStatus(
        `Sai trình tự cơ khí: cần lắp ${this.getShapeName(requiredShape, false)} trước.`,
        `Assembly sequence error: install the ${this.getShapeName(requiredShape, true)} first.`
      );
      return;
    }

    if (shape !== slot.getAttribute('data-shape')) {
      slot.classList.add('wrong');
      window.setTimeout(() => slot.classList.remove('wrong'), 500);
      this.updateStats();
      this.setStatus(
        'Chưa khớp rồi! Hãy thử mảnh khác hoặc dùng gợi ý.',
        'Not a match yet. Try another piece or use a hint.'
      );
      return;
    }

    const pieceRotation = this.pieceRotations.get(shape);
    const targetRotation = this.requiredRotations.get(shape);
    if (pieceRotation !== targetRotation) {
      slot.classList.add('wrong');
      window.setTimeout(() => slot.classList.remove('wrong'), 500);
      this.updateStats();
      this.setStatus(
        `Chi tiết đúng nhưng lệch hướng. Hãy xoay ${this.getShapeName(shape, false)} đến ${targetRotation}° rồi thử lại.`,
        `Correct component, wrong orientation. Rotate the ${this.getShapeName(shape, true)} to ${targetRotation}° and try again.`
      );
      return;
    }

    this.pieces.forEach(piece => piece.classList.remove('selected', 'hint-highlight'));
    this.slots.forEach(item => item.classList.remove('hint-highlight'));
    this.selectedShape = null;
    this.handleSnap(slot, shape);
  }

  handleSnap(slot, shape) {
    const piece = this.container.querySelector(`.puzzle-piece[data-shape="${shape}"]`);
    const sourceArt = piece && piece.querySelector('.assembly-piece-art');
    if (!sourceArt) return;
    slot.classList.add('filled');
    piece.style.display = 'none';
    const cloned = sourceArt.cloneNode(true);
    cloned.classList.remove('assembly-piece-art--ghost');
    cloned.classList.add('assembly-piece-art--placed');
    slot.innerHTML = '';
    slot.appendChild(cloned);
    this.matchedCount++;
    this.completedShapes.add(shape);
    this.refreshSlotLocks();
    this.updateStats();

    if (this.matchedCount >= this.totalSlots) {
      this.showSuccess();
      return;
    }
    this.setStatus(
      'Khớp rồi! Chọn mảnh tiếp theo để tiếp tục lắp ráp.',
      'Nice fit! Choose the next piece to continue building.'
    );
  }

  showHint() {
    const nextSlot = Array.from(this.slots).find(slot => (
      !slot.classList.contains('filled') &&
      (!slot.dataset.requires || this.completedShapes.has(slot.dataset.requires))
    ));
    if (!nextSlot) return;
    const shape = nextSlot.getAttribute('data-shape');
    const piece = this.container.querySelector(`.puzzle-piece[data-shape="${shape}"]`);
    if (!piece) return;

    this.startTimer();
    this.selectedShape = shape;
    this.pieces.forEach(item => item.classList.toggle('selected', item === piece));
    this.slots.forEach(slot => slot.classList.toggle('hint-highlight', slot === nextSlot));
    this.updateStats();
    this.setStatus(
      `Gợi ý: ${this.getShapeName(shape, false)} ở ô đang nhấp nháy. Hướng cần đạt: ${this.requiredRotations.get(shape)}°. Bấm “Xoay mảnh 90°” để chỉnh.`,
      `Hint: the ${this.getShapeName(shape, true)} belongs in the highlighted slot. Required angle: ${this.requiredRotations.get(shape)}°. Use “Rotate piece 90°” to adjust it.`
    );
  }

  rotateSelectedPiece() {
    if (!this.selectedShape) {
      this.setStatus('Hãy chọn một mảnh ghép trước khi xoay.', 'Select a piece before rotating it.');
      return;
    }
    this.startTimer();
    this.moves++;
    const rotation = (this.pieceRotations.get(this.selectedShape) + 90) % 360;
    this.pieceRotations.set(this.selectedShape, rotation);
    const piece = this.container.querySelector(`.puzzle-piece[data-shape="${this.selectedShape}"]`);
    const art = piece && piece.querySelector('.assembly-piece-art');
    if (art) art.style.transform = `rotate(${rotation}deg)`;
    this.updateStats();
    this.setStatus(
      `${this.getShapeName(this.selectedShape, false)} xoay đến ${rotation}°. So với mũi tên trong ô mục tiêu.`,
      `${this.getShapeName(this.selectedShape, true)} rotated to ${rotation}°. Compare it with the target-slot arrow.`
    );
  }

  getShapeName(shape, english) {
    const names = {
      head: ['đầu robot', 'robot head'],
      torso: ['thân robot và lõi năng lượng', 'robot torso and power core'],
      'arm-left': ['cánh tay trái có càng kẹp', 'left claw arm'],
      'arm-right': ['cánh tay phải có mỏ lết cơ khí', 'right wrench arm'],
      'leg-left': ['chân trái với bánh xích', 'left tracked leg'],
      'leg-right': ['chân phải với bàn đạp cân bằng', 'right stabilizer leg'],
      antenna: ['ăng-ten cảm biến đa hướng', 'omnidirectional sensor antenna'],
      backpack: ['bộ phản lực và bình nhiên liệu', 'jetpack and fuel cells']
    };
    const label = names[shape];
    return label ? label[english ? 1 : 0] : shape;
  }

  getShortShapeName(shape, english) {
    const names = {
      head: ['ĐẦU', 'HEAD'],
      torso: ['LÕI', 'CORE'],
      'arm-left': ['TAY TRÁI', 'LEFT ARM'],
      'arm-right': ['TAY PHẢI', 'RIGHT ARM'],
      'leg-left': ['CHÂN TRÁI', 'LEFT LEG'],
      'leg-right': ['CHÂN PHẢI', 'RIGHT LEG'],
      antenna: ['ĂNG-TEN', 'ANTENNA'],
      backpack: ['PHẢN LỰC', 'JETPACK']
    };
    const label = names[shape];
    return label ? label[english ? 1 : 0] : shape;
  }

  refreshSlotLocks() {
    this.slots.forEach(slot => {
      const requiredShape = slot.dataset.requires;
      const locked = Boolean(requiredShape && !this.completedShapes.has(requiredShape));
      slot.classList.toggle('locked', locked);
      slot.setAttribute('aria-disabled', String(locked));
    });
  }

  showSuccess() {
    if (this.timer) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    if (!this.banner) return;

    const voucherEntries = Object.entries(window.BS_VOUCHERS || {});
    if (voucherEntries.length === 0) {
      throw new Error('Voucher catalog is unavailable.');
    }
    const [voucherCode, voucherDetails] = voucherEntries[Math.floor(Math.random() * voucherEntries.length)];
    const voucherLabel = this.isEnglish() ? voucherDetails.labelEn : voucherDetails.label;
    this.banner.innerHTML = `
      <div class="minigame-success-title">🎉 ${this.text('LẮP RÁP HOÀN THÀNH!', 'ASSEMBLY COMPLETE!')} 🎉</div>
      <p class="minigame-success-copy">
        ${this.text('Bạn hoàn thành trong', 'You finished in')} <strong>${this.timerText.textContent}</strong>
        ${this.text('với', 'with')} <strong>${this.moves}</strong> ${this.text('lượt thử.', 'moves.')}
        ${this.text('Phần thưởng:', 'Your reward:')} <strong>${voucherLabel}</strong>
      </p>
      <div class="voucher-box">
        <span>${this.text('MÃ VOUCHER:', 'VOUCHER CODE:')}</span>
        <strong id="voucher-code-val">${voucherCode}</strong>
        <button id="copy-voucher-btn" type="button" class="btn btn-sm btn-primary">${this.text('SAO CHÉP MÃ', 'COPY CODE')}</button>
      </div>
      <div id="copy-status-msg" class="minigame-copy-status" aria-live="polite"></div>
    `;
    this.banner.style.display = 'block';
    if (this.hintBtn) this.hintBtn.disabled = true;
    if (this.rotateBtn) this.rotateBtn.disabled = true;
    this.setStatus(
      'Tuyệt vời! Mô hình đã hoàn thành. Bạn có thể sao chép mã giảm giá bên dưới.',
      'Great job! The model is complete. Copy your discount code below.'
    );

    const copyBtn = this.banner.querySelector('#copy-voucher-btn');
    copyBtn.addEventListener('click', async () => {
      const statusMsg = this.banner.querySelector('#copy-status-msg');
      try {
        if (!navigator.clipboard) throw new Error('Clipboard access is unavailable');
        await navigator.clipboard.writeText(voucherCode);
        copyBtn.textContent = this.text('ĐÃ SAO CHÉP ✓', 'COPIED ✓');
        statusMsg.textContent = this.text(
          'Đã sao chép mã. Dán mã tại trang thanh toán để nhận ưu đãi.',
          'Code copied. Paste it at checkout to apply your discount.'
        );
        if (window.bsUI && window.bsUI.showToast) {
          window.bsUI.showToast(
            this.text(`Đã sao chép mã ${voucherCode}!`, `${voucherCode} copied!`),
            'success'
          );
        }
      } catch (error) {
        console.error('Không thể sao chép mã voucher:', error);
        statusMsg.textContent = this.text(
          `Không thể tự sao chép. Hãy chọn và sao chép mã ${voucherCode}.`,
          `Could not copy automatically. Please select and copy ${voucherCode}.`
        );
      }
    });

    if (window.bsUI && window.bsUI.showToast) {
      window.bsUI.showToast(
        this.text(
          'Chúc mừng! Bạn đã hoàn thành mô hình và nhận mã giảm giá.',
          'Congratulations! You completed the model and earned a discount.'
        ),
        'success'
      );
    }
  }

  resetGame() {
    window.clearInterval(this.timer);
    this.timer = null;
    this.matchedCount = 0;
    this.moves = 0;
    this.elapsedSeconds = 0;
    this.selectedShape = null;
    this.completedShapes.clear();
    this.pieceRotations.clear();
    this.requiredRotations.clear();
    if (this.banner) {
      this.banner.style.display = 'none';
      this.banner.innerHTML = '';
    }

    this.slots.forEach(slot => {
      slot.classList.remove('filled', 'wrong', 'highlight', 'hint-highlight', 'locked');
      const shape = slot.getAttribute('data-shape');
      const rotation = Math.floor(Math.random() * 4) * 90;
      this.requiredRotations.set(shape, rotation);
      slot.innerHTML = `<span class="puzzle-slot-index"></span><span class="puzzle-slot-name">${this.getShortShapeName(shape, this.isEnglish())}</span><span class="puzzle-slot-orientation" aria-hidden="true" title="${rotation}°">↑</span>`;
      slot.querySelector('.puzzle-slot-orientation').style.transform = `rotate(${rotation}deg)`;
      slot.setAttribute('aria-label', this.text(
        `Vị trí ${this.getShapeName(shape, false)}, hướng ${rotation} độ`,
        `${this.getShapeName(shape, true)} slot, ${rotation} degree orientation`
      ));
      slot.setAttribute('aria-disabled', 'false');
    });
    this.pieces.forEach(piece => {
      piece.style.display = 'flex';
      piece.style.opacity = '1';
      piece.classList.remove('selected', 'hint-highlight');
      const shape = piece.dataset.shape;
      const requiredRotation = this.requiredRotations.get(shape);
      const offset = (Math.floor(Math.random() * 3) + 1) * 90;
      const rotation = (requiredRotation + offset) % 360;
      this.pieceRotations.set(shape, rotation);
      const art = piece.querySelector('.assembly-piece-art');
      if (art) art.style.transform = `rotate(${rotation}deg)`;
    });
    if (this.hintBtn) this.hintBtn.disabled = false;
    this.shufflePieces();
    this.refreshSlotLocks();
    this.slots.forEach((slot, index) => {
      const indexLabel = slot.querySelector('.puzzle-slot-index');
      if (indexLabel) indexLabel.textContent = String(index + 1).padStart(2, '0');
    });
    this.updateStats();
    this.setStatus(
      'Khó: lắp lõi trước, mở khóa các cụm phụ thuộc, rồi xoay chi tiết cho khớp mũi tên.',
      'Hard mode: install the core first, unlock dependent assemblies, then rotate each part to match its arrow.'
    );
  }

  shufflePieces() {
    const shuffle = elements => {
      const items = Array.from(elements);
      for (let index = items.length - 1; index > 0; index--) {
        const swapIndex = Math.floor(Math.random() * (index + 1));
        [items[index], items[swapIndex]] = [items[swapIndex], items[index]];
      }
      items.forEach(item => item.parentElement.appendChild(item));
    };
    if (this.pieces.length > 1) shuffle(this.pieces);
    if (this.slots.length > 1) shuffle(this.slots);
  }
}

document.addEventListener('DOMContentLoaded', () => {
  document.querySelectorAll('.carousel-drag-container').forEach(element => new DragScroll(element));
  new AssemblyMiniGame();
});

window.initDragScroll = element => new DragScroll(element);
