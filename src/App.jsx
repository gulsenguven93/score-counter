import { useState } from "react";
import "./App.css";

const KUT_ROUNDS = [
  "3'lü Küt",
  "3'lü Seri",
  "3'lü Küt – 3'lü Seri",
  "2–3'lü Küt",
  "2–3'lü Seri",
  "4'lü Küt",
  "4'lü Seri",
  "4'lü Küt – 4'lü Seri",
  "2–4'lü Küt",
  "2–4'lü Seri",
  "5'li Seri",
  "Elden",
];

function ScoreInput({ score, onScoreChange, displayFinisherDash = false }) {
  const [draft, setDraft] = useState(String(score));
  const [isEditing, setIsEditing] = useState(false);
  const showFinisherDash = displayFinisherDash && score === -20 && !isEditing;

  function handleBlur() {
    const numericScore = Number(draft);

    if (Number.isNaN(numericScore)) {
      setDraft(String(score));
    } else {
      setDraft(String(numericScore));
    }

    setIsEditing(false);
  }

  return (
    <span className="score-input-wrap">
      <input
        type="number"
        aria-label={
          displayFinisherDash ? "Eli bitiren puanını düzenle" : "Tur puanı"
        }
        className={
          displayFinisherDash
            ? "score-input finisher-score-input"
            : "score-input"
        }
        value={showFinisherDash ? "" : draft}
        onFocus={() => {
          if (showFinisherDash) {
            setIsEditing(true);
            setDraft(String(score));
          }
        }}
        onChange={(event) => {
          setDraft(event.target.value);
          onScoreChange(event.target.value);
        }}
        onBlur={handleBlur}
      />
      {showFinisherDash && (
        <span aria-hidden="true" className="finisher-line" />
      )}
    </span>
  );
}

function App() {
  const [players, setPlayers] = useState([]);
  const [playerCount, setPlayerCount] = useState("");
  const [isGameStarted, setIsGameStarted] = useState(false);
  const [currentPlayerIndex, setCurrentPlayerIndex] = useState(0);
  const [currentScore, setCurrentScore] = useState("");
  const [isGameFinished, setIsGameFinished] = useState(false);
  const [isFinishConfirmationOpen, setIsFinishConfirmationOpen] =
    useState(false);
  const [isCardInfoOpen, setIsCardInfoOpen] = useState(false);
  const [round, setRound] = useState(1);
  const [isFreeRoundComplete, setIsFreeRoundComplete] = useState(false);
  const [kutWinnerIndex, setKutWinnerIndex] = useState("");
  const [kutRoundScores, setKutRoundScores] = useState([]);
  const [gameType, setGameType] = useState("");
  const [targetScore, setTargetScore] = useState("");
  const [maxRounds, setMaxRounds] = useState("");

  const winningScore = isGameFinished
    ? gameType === "kut"
      ? Math.min(...players.map((player) => getTotalScore(player.scores)))
      : Math.max(...players.map((player) => getTotalScore(player.scores)))
    : null;

  const leaderboard = [...players].sort((firstPlayer, secondPlayer) => {
    const scoreDifference =
      getTotalScore(firstPlayer.scores) - getTotalScore(secondPlayer.scores);

    return gameType === "kut" ? scoreDifference : -scoreDifference;
  });

  const startNewGame = () => {
    setPlayers([]);
    setPlayerCount("");
    setIsGameStarted(false);
    setIsGameFinished(false);
    setIsFinishConfirmationOpen(false);
    setIsCardInfoOpen(false);
    setGameType("");
    setTargetScore("");
    setMaxRounds("");
    setCurrentScore("");
    setCurrentPlayerIndex(0);
    setRound(1);
    setIsFreeRoundComplete(false);
    setKutWinnerIndex("");
    setKutRoundScores([]);
  };

  function updatePlayerName(index, value) {
    setPlayers((prevPlayers) =>
      prevPlayers.map((player, i) =>
        i === index ? { ...player, name: value } : player,
      ),
    );
  }

  function createPlayers() {
    const count = Number(playerCount);

    if (!Number.isInteger(count) || count <= 0) return;

    const newPlayers = Array.from({ length: count }, () => ({
      name: "",
      scores: [],
    }));

    setPlayers(newPlayers);
    setGameType("");
    setTargetScore("");
    setMaxRounds("");
    setKutWinnerIndex("");
    setKutRoundScores(newPlayers.map(() => ""));
  }

  function startGame() {
    const finalizedPlayers = players.map((player, index) => ({
      ...player,
      name:
        player.name && player.name.trim().length > 0
          ? player.name
          : `${index + 1}. Oyuncu`,
    }));

    setPlayers(finalizedPlayers);
    setIsGameStarted(true);
    setCurrentPlayerIndex(0);
    setRound(1);
    setIsFreeRoundComplete(false);
    setKutWinnerIndex("");
    setKutRoundScores(players.map(() => ""));
  }

  function submitScore() {
    if (currentScore === "") return;

    const score = Number(currentScore);
    if (Number.isNaN(score)) return;

    const updatedPlayers = players.map((player, index) =>
      index === currentPlayerIndex
        ? { ...player, scores: [...player.scores, score] }
        : player,
    );

    const currentPlayer = updatedPlayers[currentPlayerIndex];
    const newTotal = getTotalScore(currentPlayer.scores);

    if (gameType === "target" && newTotal >= Number(targetScore)) {
      setPlayers(updatedPlayers);
      setIsGameFinished(true);
      setCurrentScore("");
      return;
    }

    const nextIndex = (currentPlayerIndex + 1) % players.length;
    const nextRound = nextIndex === 0 ? round + 1 : round;

    const gameEnded = gameType === "round" && nextRound > Number(maxRounds);

    setPlayers(updatedPlayers);
    setCurrentScore("");

    if (gameEnded) {
      setIsGameFinished(true);
      return;
    }

    if (gameType === "free" && nextIndex === 0) {
      setIsFreeRoundComplete(true);
      return;
    }

    setCurrentPlayerIndex(nextIndex);

    if (nextIndex === 0) {
      setRound((r) => r + 1);
    }
  }

  function continueFreeGame() {
    setIsFreeRoundComplete(false);
    setCurrentPlayerIndex(0);
    setRound((currentRound) => currentRound + 1);
  }

  function finishGame() {
    setIsFinishConfirmationOpen(true);
  }

  function confirmFinishGame() {
    setIsFinishConfirmationOpen(false);
    setIsGameFinished(true);
  }

  function updateKutWinner(value) {
    if (kutWinnerIndex !== "") {
      const previousWinnerIndex = Number(kutWinnerIndex);
      setKutRoundScores((scores) =>
        scores.map((score, index) =>
          index === previousWinnerIndex ? "" : score,
        ),
      );
    }

    setKutWinnerIndex(value);
  }

  function submitKutRound() {
    if (kutWinnerIndex === "") return;

    const winnerIndex = Number(kutWinnerIndex);
    const hasMissingScores = kutRoundScores.some(
      (score, index) => index !== winnerIndex && score === "",
    );

    if (hasMissingScores) return;

    const updatedPlayers = players.map((player, index) => ({
      ...player,
      scores: [
        ...player.scores,
        index === winnerIndex ? -20 : Number(kutRoundScores[index]),
      ],
    }));

    setPlayers(updatedPlayers);
    setKutWinnerIndex("");
    setKutRoundScores(players.map(() => ""));

    if (round === KUT_ROUNDS.length) {
      setIsGameFinished(true);
    } else {
      setRound((currentRound) => currentRound + 1);
    }
  }

  function getTotalScore(scores) {
    return scores.reduce((total, score) => total + score, 0);
  }

  function updateScore(playerIndex, scoreIndex, newValue) {
    const score = Number(newValue);
    if (Number.isNaN(score)) return;

    const updatedPlayers = players.map((player, index) => {
      if (index !== playerIndex) return player;

      const scores = [...player.scores];
      scores[scoreIndex] = score;
      return { ...player, scores };
    });

    setPlayers(updatedPlayers);

    if (
      gameType === "target" &&
      getTotalScore(updatedPlayers[playerIndex].scores) >= Number(targetScore)
    ) {
      setIsGameFinished(true);
    }
  }

  function getMaxRoundCount() {
    return Math.max(0, ...players.map((player) => player.scores.length));
  }

  return (
    <div className="app-container">
      <div className="card">
        <div className="card-heading">
          <h1 className="title">
            {gameType === "kut" ? "KÜT" : "SKOR TAKİBİ"}
          </h1>
          {gameType === "kut" && !isGameFinished && (
            <button
              aria-expanded={isCardInfoOpen}
              aria-label="Kart puanlarını göster"
              aria-controls="card-info-dialog"
              className="info-button"
              onClick={() => setIsCardInfoOpen(true)}
              type="button"
            >
              i
            </button>
          )}
        </div>
        {!isGameStarted && (
          <div className="input-row">
            <input
              type="number"
              placeholder="Oyuncu Sayısı"
              value={playerCount}
              onChange={(e) => setPlayerCount(e.target.value)}
            />
            <button onClick={createPlayers}>Oyuncuları Oluştur</button>
            <p>Oyuncu Sayısı: {players.length}</p>
          </div>
        )}

        {players.length > 0 && !isGameStarted && (
          <div>
            <h3>Oyuncu İsimleri</h3>

            {players.map((player, index) => (
              <div className="player-name" key={index}>
                <input
                  type="text"
                  placeholder={`${index + 1}. Oyuncu`}
                  value={player.name}
                  onChange={(e) => updatePlayerName(index, e.target.value)}
                />
              </div>
            ))}

            <div className="game-type">
              <select
                value={gameType}
                onChange={(e) => {
                  setGameType(e.target.value);
                  setTargetScore("");
                  setMaxRounds("");
                }}
              >
                <option value="">Oyun Tipi Seçin</option>
                <option value="free">Serbest Oyun</option>
                <option value="target">Hedef Puana Ulaş</option>
                <option value="round">Sabit Tur Sayılı</option>
                <option value="kut">Küt</option>
              </select>
              {gameType === "target" && (
                <input
                  type="number"
                  placeholder="Hedef Puan"
                  value={targetScore}
                  onChange={(e) => setTargetScore(e.target.value)}
                />
              )}

              {gameType === "round" && (
                <input
                  type="number"
                  placeholder="Tur Sayısı"
                  value={maxRounds}
                  onChange={(e) => setMaxRounds(e.target.value)}
                />
              )}
            </div>

            <button
              className="secondary"
              onClick={startGame}
              disabled={
                !gameType ||
                (gameType === "target" && !targetScore) ||
                (gameType === "round" && !maxRounds)
              }
            >
              Oyuna Başla
            </button>
          </div>
        )}

        {isGameStarted && !isGameFinished && (
          <div>
            <div className="round-display">{round}. TUR</div>
            {gameType === "kut" ? (
              <>
                <h2 className="current-player">{KUT_ROUNDS[round - 1]}</h2>
                <p className="kut-instructions">
                  Eli bitiren oyuncuyu seçin; diğer oyuncuların kalan kart
                  puanlarını girin.
                </p>
                <label className="kut-winner-label" htmlFor="kut-winner">
                  Eli bitiren oyuncu
                </label>
                <select
                  id="kut-winner"
                  value={kutWinnerIndex}
                  onChange={(event) => updateKutWinner(event.target.value)}
                >
                  <option value="">Oyuncu seçin</option>
                  {players.map((player, index) => (
                    <option key={index} value={index}>
                      {player.name}
                    </option>
                  ))}
                </select>
                <div className="kut-score-entry">
                  {players.map((player, index) => {
                    const isFinisher =
                      kutWinnerIndex !== "" && Number(kutWinnerIndex) === index;

                    return (
                      <label className="kut-score-player" key={index}>
                        <span>{player.name}</span>
                        {isFinisher ? (
                          <span className="kut-finisher-input-wrap">
                            <input
                              aria-label="Eli bitiren oyuncu için puan işareti"
                              className="kut-finisher-score"
                              disabled
                              type="number"
                              value=""
                            />
                            <span
                              aria-hidden="true"
                              className="finisher-line"
                            />
                          </span>
                        ) : (
                          <input
                            type="number"
                            min="0"
                            placeholder="Kalan kart puanı"
                            value={kutRoundScores[index] ?? ""}
                            onChange={(event) =>
                              setKutRoundScores((scores) =>
                                scores.map((score, scoreIndex) =>
                                  scoreIndex === index
                                    ? event.target.value
                                    : score,
                                ),
                              )
                            }
                          />
                        )}
                      </label>
                    );
                  })}
                </div>
                <button
                  className="secondary"
                  onClick={submitKutRound}
                  disabled={
                    kutWinnerIndex === "" ||
                    kutRoundScores.some(
                      (score, index) =>
                        index !== Number(kutWinnerIndex) && score === "",
                    )
                  }
                >
                  Turu Kaydet
                </button>
                <button className="secondary" onClick={finishGame}>
                  Oyunu Bitir
                </button>
              </>
            ) : isFreeRoundComplete ? (
              <>
                <p>Tur tamamlandı. Devam etmek ister misiniz?</p>
                <button className="secondary" onClick={continueFreeGame}>
                  Devam Et
                </button>
                <button className="secondary" onClick={finishGame}>
                  Oyunu Bitir
                </button>
              </>
            ) : (
              <>
                <h2 className="current-player">
                  {players[currentPlayerIndex].name}
                </h2>
                <input
                  type="number"
                  placeholder="Puan"
                  value={currentScore}
                  onChange={(e) => setCurrentScore(e.target.value)}
                />
                <button
                  className="secondary"
                  onClick={submitScore}
                  disabled={currentScore === ""}
                >
                  Sıradaki oyuncu
                </button>
              </>
            )}

            {gameType !== "free" && (
              <div className="scores-table-container">
                <h3 className="scores-table-title">Puanlar</h3>
                <div className="scores-table">
                  <div
                    className="scores-table-header"
                    style={{
                      gridTemplateColumns: `repeat(${players.length}, 1fr)`,
                    }}
                  >
                    {players.map((player, index) => (
                      <div key={index} className="score-column-header">
                        {player.name}
                      </div>
                    ))}
                  </div>
                  <div className="scores-table-body">
                    {Array.from({ length: getMaxRoundCount() }).map(
                      (_, roundIndex) => (
                        <div
                          key={roundIndex}
                          className="scores-table-row"
                          style={{
                            gridTemplateColumns: `repeat(${players.length}, 1fr)`,
                          }}
                        >
                          {players.map((player, playerIndex) => (
                            <div key={playerIndex} className="score-cell">
                              {player.scores[roundIndex] !== undefined ? (
                                <ScoreInput
                                  score={player.scores[roundIndex]}
                                  displayFinisherDash={
                                    gameType === "kut" &&
                                    player.scores[roundIndex] === -20
                                  }
                                  onScoreChange={(value) =>
                                    updateScore(playerIndex, roundIndex, value)
                                  }
                                />
                              ) : (
                                <span className="score-empty">-</span>
                              )}
                            </div>
                          ))}
                        </div>
                      ),
                    )}
                  </div>
                  <div
                    className="scores-table-footer"
                    style={{
                      gridTemplateColumns: `repeat(${players.length}, 1fr)`,
                    }}
                  >
                    {players.map((player, index) => (
                      <div key={index} className="score-total">
                        Toplam: {getTotalScore(player.scores)}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
        {isGameFinished && (
          <div>
            <h3 className="score-title">Skorlar</h3>
            <ul className="final-scores">
              {leaderboard.map((player, index) => {
                const total = getTotalScore(player.scores);
                const isLeader = total === winningScore;

                return (
                  <li
                    className={`final-score${isLeader ? " is-leader" : ""}`}
                    key={index}
                  >
                    <span className="final-score-name">{player.name}</span>
                    <span className="final-score-total">{total} puan</span>
                  </li>
                );
              })}
            </ul>
            <button className="secondary" onClick={startNewGame}>
              Yeni Oyun
            </button>
          </div>
        )}
        {isFinishConfirmationOpen && (
          <div className="confirm-overlay">
            <section
              className="confirm-dialog"
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="finish-confirmation-title"
              aria-describedby="finish-confirmation-description"
            >
              <h2 id="finish-confirmation-title">Oyunu bitir?</h2>
              <p id="finish-confirmation-description">
                {gameType === "kut"
                  ? "Bu turda kaydedilmemiş puanlar eklenmeyecek. Oyunu bitirmek istediğinizden emin misiniz?"
                  : "Oyunu bitirmek istediğinizden emin misiniz?"}
              </p>
              <div className="confirm-actions">
                <button
                  className="confirm-cancel"
                  onClick={() => setIsFinishConfirmationOpen(false)}
                  type="button"
                  autoFocus
                >
                  Vazgeç
                </button>
                <button
                  className="confirm-accept"
                  onClick={confirmFinishGame}
                  type="button"
                >
                  Oyunu Bitir
                </button>
              </div>
            </section>
          </div>
        )}
        {isCardInfoOpen && !isGameFinished && (
          <div className="confirm-overlay">
            <section
              className="confirm-dialog card-info-dialog"
              id="card-info-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby="card-info-title"
            >
              <h2 id="card-info-title">Kart puanları</h2>
              <ul className="card-value-list">
                <li>
                  <span>2–10</span>
                  <strong>Kartın üzerindeki sayı</strong>
                </li>
                <li>
                  <span>Vale (J), Kız (Q), Papaz (K)</span>
                  <strong>10 puan</strong>
                </li>
                <li>
                  <span>As (A)</span>
                  <strong>11 puan</strong>
                </li>
                <li>
                  <span>Joker</span>
                  <strong>25 puan</strong>
                </li>
              </ul>
              <div className="confirm-actions">
                <button
                  className="confirm-accept"
                  onClick={() => setIsCardInfoOpen(false)}
                  type="button"
                >
                  Kapat
                </button>
              </div>
            </section>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
