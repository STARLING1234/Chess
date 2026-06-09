class ChessGame {
  constructor() {
    this.squares = document.querySelectorAll('.chess-board div');
    this.selectedSquare = null;
    this.validMoves = [];
    this.currentPlayer = 'white'; // white starts
    this.gameStatus = document.getElementById('game-status');
    
    // Initialize board with pieces
    this.initializeBoard();
    this.addEventListeners();
    this.updateStatus();
  }

  initializeBoard() {
    // Store piece positions
    this.pieces = {
      white: new Set([48, 49, 50, 51, 52, 53, 54, 55, 56, 57, 58, 59, 60, 61, 62, 63]),
      black: new Set([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15])
    };
  }

  addEventListeners() {
    this.squares.forEach((square, index) => {
      square.addEventListener('click', () => this.handleSquareClick(index));
    });
  }

  handleSquareClick(index) {
    const piece = this.squares[index].textContent;

    // If clicking a valid move
    if (this.validMoves.includes(index)) {
      this.movePiece(this.selectedSquare, index);
      this.clearHighlights();
      this.selectedSquare = null;
      this.togglePlayer();
      return;
    }

    // If clicking your own piece
    if (this.isPieceOfCurrentPlayer(index)) {
      this.clearHighlights();
      this.selectedSquare = index;
      this.squares[index].classList.add('selected');
      this.validMoves = this.getValidMoves(index);
      this.validMoves.forEach(move => {
        this.squares[move].classList.add('valid-move');
      });
    } else {
      this.clearHighlights();
      this.selectedSquare = null;
    }
  }

  isPieceOfCurrentPlayer(index) {
    const piece = this.squares[index].textContent;
    if (!piece) return false;

    const isWhitePiece = /[♔♕♖♗♘♙]/.test(piece);
    const isBlackPiece = /[♚♛♜♝♞♟]/.test(piece);

    if (this.currentPlayer === 'white') return isWhitePiece;
    if (this.currentPlayer === 'black') return isBlackPiece;
    return false;
  }

  getValidMoves(index) {
    const piece = this.squares[index].textContent;
    const moves = [];
    const row = Math.floor(index / 8);
    const col = index % 8;

    // Pawn moves
    if (piece === '♙' || piece === '♟') {
      const direction = piece === '♙' ? -1 : 1;
      const startRow = piece === '♙' ? 6 : 1;

      const nextIndex = index + direction * 8;
      if (nextIndex >= 0 && nextIndex < 64 && !this.squares[nextIndex].textContent) {
        moves.push(nextIndex);

        // Two squares from start
        if (row === startRow) {
          const twoSquares = index + direction * 16;
          if (!this.squares[twoSquares].textContent) {
            moves.push(twoSquares);
          }
        }
      }

      // Capture diagonally
      [-1, 1].forEach(colOffset => {
        const captureIndex = index + direction * 8 + colOffset;
        const captureCol = captureIndex % 8;
        if (captureIndex >= 0 && captureIndex < 64 &&
          Math.abs(col - captureCol) === 1 &&
          this.squares[captureIndex].textContent) {
          moves.push(captureIndex);
        }
      });
    }

    // Rook moves (horizontal and vertical)
    if (piece === '♖' || piece === '♜') {
      moves.push(...this.getStraightMoves(index, row, col));
    }

    // Knight moves
    if (piece === '♘' || piece === '♞') {
      const knightMoves = [
        -17, -15, -10, -6, 6, 10, 15, 17
      ];
      knightMoves.forEach(move => {
        const newIndex = index + move;
        if (newIndex >= 0 && newIndex < 64) {
          const newRow = Math.floor(newIndex / 8);
          const newCol = newIndex % 8;
          if (Math.abs(newRow - row) <= 2 && Math.abs(newCol - col) <= 2) {
            if (!this.isOwnPiece(newIndex)) {
              moves.push(newIndex);
            }
          }
        }
      });
    }

    // Bishop moves (diagonals)
    if (piece === '♗' || piece === '♝') {
      moves.push(...this.getDiagonalMoves(index, row, col));
    }

    // Queen moves (straight + diagonal)
    if (piece === '♕' || piece === '♛') {
      moves.push(...this.getStraightMoves(index, row, col));
      moves.push(...this.getDiagonalMoves(index, row, col));
    }

    // King moves (one square in any direction)
    if (piece === '♔' || piece === '♚') {
      for (let r = -1; r <= 1; r++) {
        for (let c = -1; c <= 1; c++) {
          if (r === 0 && c === 0) continue;
          const newIndex = index + r * 8 + c;
          const newRow = Math.floor(newIndex / 8);
          const newCol = newIndex % 8;
          if (newIndex >= 0 && newIndex < 64 &&
            Math.abs(newRow - row) <= 1 &&
            Math.abs(newCol - col) <= 1) {
            if (!this.isOwnPiece(newIndex)) {
              moves.push(newIndex);
            }
          }
        }
      }
    }

    return moves;
  }

  getStraightMoves(index, row, col) {
    const moves = [];
    const directions = [-8, 8, -1, 1]; // up, down, left, right

    directions.forEach(dir => {
      let newIndex = index + dir;
      while (newIndex >= 0 && newIndex < 64) {
        const newRow = Math.floor(newIndex / 8);
        const newCol = newIndex % 8;

        // Check boundaries
        if (Math.abs(newRow - row) + Math.abs(newCol - col) !== Math.abs(dir)) break;

        if (this.isOwnPiece(newIndex)) break;

        moves.push(newIndex);

        if (this.squares[newIndex].textContent) break; // Capture only

        newIndex += dir;
      }
    });

    return moves;
  }

  getDiagonalMoves(index, row, col) {
    const moves = [];
    const directions = [-9, -7, 7, 9]; // diagonals

    directions.forEach(dir => {
      let newIndex = index + dir;
      while (newIndex >= 0 && newIndex < 64) {
        const newRow = Math.floor(newIndex / 8);
        const newCol = newIndex % 8;

        // Check if still on diagonal
        if (Math.abs(newRow - row) !== Math.abs(newCol - col)) break;

        if (this.isOwnPiece(newIndex)) break;

        moves.push(newIndex);

        if (this.squares[newIndex].textContent) break; // Capture only

        newIndex += dir;
      }
    });

    return moves;
  }

  isOwnPiece(index) {
    const piece = this.squares[index].textContent;
    if (!piece) return false;

    const isWhitePiece = /[♔♕♖♗♘♙]/.test(piece);
    const isBlackPiece = /[♚♛♜♝♞♟]/.test(piece);

    if (this.currentPlayer === 'white') return isWhitePiece;
    if (this.currentPlayer === 'black') return isBlackPiece;
    return false;
  }

  movePiece(fromIndex, toIndex) {
    const piece = this.squares[fromIndex].textContent;
    this.squares[toIndex].textContent = piece;
    this.squares[fromIndex].textContent = '';
  }

  togglePlayer() {
    this.currentPlayer = this.currentPlayer === 'white' ? 'black' : 'white';
    this.updateStatus();
  }

  updateStatus() {
    const playerName = this.currentPlayer.charAt(0).toUpperCase() + this.currentPlayer.slice(1);
    if (this.gameStatus) {
      this.gameStatus.textContent = `${playerName}'s Turn`;
      this.gameStatus.className = `game-status ${this.currentPlayer}`;
    }
  }

  clearHighlights() {
    this.squares.forEach(square => {
      square.classList.remove('selected', 'valid-move');
    });
    this.validMoves = [];
  }
}

// Start game when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
  new ChessGame();
});
