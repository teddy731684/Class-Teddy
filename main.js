import { Game } from './game.js';
import { UI } from './ui.js';

let game = new Game();
let ui;

function handleCellClick(row, col) {
    console.log(`Cell clicked: ${row}, ${col}`);
    const winner = game.checkWin();
    if (winner) return;

    if (game.selectedPiece) {
        const moveResult = game.move(row, col);
        if (moveResult) {
            ui.render();
            return;
        }
    }

    // Try selecting a piece if no valid move was made
    if (game.selectPiece(row, col)) {
        ui.render();
    }
}

function init() {
    ui = new UI(game, handleCellClick);
    ui.render();

    document.getElementById('reset-btn').addEventListener('click', () => {
        game = new Game();
        ui.game = game;
        ui.render();
    });
}

document.addEventListener('DOMContentLoaded', init);
