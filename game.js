/**
 * Game logic for Antigravity Checkers
 */

export const PLAYER1 = 1; // Dark / Red
export const PLAYER2 = 2; // Light / Blue

export class Game {
    constructor() {
        this.board = Array(8).fill(null).map(() => Array(8).fill(null));
        this.turn = PLAYER1;
        this.selectedPiece = null;
        this.validMoves = [];
        this.multiJumpOnly = false; // If true, player MUST move the current selectedPiece
        this.score = { 1: 0, 2: 0 };
        this.initBoard();
    }

    initBoard() {
        for (let row = 0; row < 8; row++) {
            for (let col = 0; col < 8; col++) {
                // Checkers only played on dark cells
                if ((row + col) % 2 !== 0) {
                    if (row < 3) {
                        this.board[row][col] = { player: PLAYER2, king: false };
                    } else if (row > 4) {
                        this.board[row][col] = { player: PLAYER1, king: false };
                    }
                }
            }
        }
    }

    getPiece(row, col) {
        if (row < 0 || row >= 8 || col < 0 || col >= 8) return null;
        return this.board[row][col];
    }

    selectPiece(row, col) {
        if (this.multiJumpOnly) return false; // Must finish multi-jump
        const piece = this.getPiece(row, col);
        if (piece && piece.player === this.turn) {
            this.selectedPiece = { row, col };
            this.validMoves = this.calculateValidMoves(row, col);
            return true;
        }
        return false;
    }

    calculateValidMoves(row, col) {
        const piece = this.getPiece(row, col);
        if (!piece) return [];

        const moves = [];
        const directions = piece.king
            ? [[1, 1], [1, -1], [-1, 1], [-1, -1]]
            : (piece.player === PLAYER1 ? [[-1, 1], [-1, -1]] : [[1, 1], [1, -1]]);

        // Basic moves and Captures
        for (const [dr, dc] of directions) {
            // Check slide
            const nr = row + dr;
            const nc = col + dc;
            if (this.isWithinBounds(nr, nc) && !this.getPiece(nr, nc)) {
                moves.push({ row: nr, col: nc, type: 'move' });
            }

            // Check jump
            const jr = row + dr * 2;
            const jc = col + dc * 2;
            if (this.isWithinBounds(jr, jc) && !this.getPiece(jr, jc)) {
                const midPiece = this.getPiece(row + dr, col + dc);
                if (midPiece && midPiece.player !== piece.player) {
                    moves.push({ row: jr, col: jc, type: 'jump', captured: { row: row + dr, col: col + dc } });
                }
            }
        }

        // Mandatory jump rule: if any jump exists for any piece, only jumps are valid.
        // For simplicity in this first version, we'll just prioritize jumps for the selected piece.
        const jumps = moves.filter(m => m.type === 'jump');
        return jumps.length > 0 ? jumps : moves;
    }

    isWithinBounds(row, col) {
        return row >= 0 && row < 8 && col >= 0 && col < 8;
    }

    move(toRow, toCol) {
        const move = this.validMoves.find(m => m.row === toRow && m.col === toCol);
        if (!move) return false;

        const piece = this.board[this.selectedPiece.row][this.selectedPiece.col];

        // Execute move
        this.board[toRow][toCol] = piece;
        this.board[this.selectedPiece.row][this.selectedPiece.col] = null;

        // Check for capture
        if (move.type === 'jump') {
            this.board[move.captured.row][move.captured.col] = null;
            this.score[this.turn]++;

            // Check for multi-jump
            const nextJumps = this.calculateValidMoves(toRow, toCol).filter(m => m.type === 'jump');
            if (nextJumps.length > 0) {
                this.selectedPiece = { row: toRow, col: toCol };
                this.validMoves = nextJumps;
                this.multiJumpOnly = true;
                return { multiJump: true };
            }
        }

        // Check for King promotion
        if (this.turn === PLAYER1 && toRow === 0) piece.king = true;
        if (this.turn === PLAYER2 && toRow === 7) piece.king = true;

        // End turn
        this.turn = this.turn === PLAYER1 ? PLAYER2 : PLAYER1;
        this.selectedPiece = null;
        this.validMoves = [];
        this.multiJumpOnly = false;
        return { success: true };
    }

    checkWin() {
        // Simple win check: count pieces
        let p1 = 0, p2 = 0;
        for (let r = 0; r < 8; r++) {
            for (let c = 0; c < 8; c++) {
                const p = this.board[r][c];
                if (p?.player === PLAYER1) p1++;
                if (p?.player === PLAYER2) p2++;
            }
        }
        if (p1 === 0) return PLAYER2;
        if (p2 === 0) return PLAYER1;
        return null;
    }
}
