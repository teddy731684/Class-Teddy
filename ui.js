/**
 * UI handling for Antigravity Checkers
 */

export class UI {
    constructor(game, onCellClick) {
        this.game = game;
        this.onCellClick = onCellClick;
        this.boardElement = document.getElementById('board');
        this.turnIndicator = id('turn-indicator');
        this.player1El = id('player-1');
        this.player2El = id('player-2');
        this.score1El = id('score-1');
        this.score2El = id('score-2');

        function id(name) { return document.getElementById(name); }
    }

    render() {
        this.boardElement.innerHTML = '';
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const cell = document.createElement('div');
                cell.className = `cell ${(r + c) % 2 === 0 ? 'light' : 'dark'}`;
                cell.dataset.row = r;
                cell.dataset.col = c;

                const pieceData = this.game.board[r][c];
                if (pieceData) {
                    const piece = document.createElement('div');
                    piece.className = `piece player${pieceData.player} ${pieceData.king ? 'king' : ''}`;

                    // Highlight pieces that can be moved
                    if (pieceData.player === this.game.turn && !this.game.multiJumpOnly) {
                        piece.classList.add('interactable');
                    }
                    if (this.game.selectedPiece && this.game.selectedPiece.row === r && this.game.selectedPiece.col === c) {
                        piece.classList.add('selected');
                        piece.classList.add('interactable');
                    }

                    cell.appendChild(piece);
                }

                if (this.game.validMoves.some(m => m.row === r && m.col === c)) {
                    cell.classList.add('valid-move');
                }

                // cell.addEventListener('click', () => this.onCellClick(r, c));
                this.boardElement.appendChild(cell);
            }
        }

        // Add event delegation once
        if (!this.delegateAdded) {
            this.boardElement.addEventListener('click', (e) => {
                const cell = e.target.closest('.cell');
                if (cell) {
                    const r = parseInt(cell.dataset.row);
                    const c = parseInt(cell.dataset.col);
                    this.onCellClick(r, c);
                }
            });
            this.delegateAdded = true;
        }

        this.updateStatus();
    }

    updateStatus() {
        const turn = this.game.turn;
        this.turnIndicator.textContent = `Player ${turn}'s Turn`;
        this.player1El.classList.toggle('active', turn === 1);
        this.player2El.classList.toggle('active', turn === 2);
        this.score1El.textContent = this.game.score[1];
        this.score2El.textContent = this.game.score[2];

        const winner = this.game.checkWin();
        if (winner) {
            this.turnIndicator.textContent = `Player ${winner} WINS!`;
            this.turnIndicator.style.color = 'var(--accent-color)';
        }
    }
}
