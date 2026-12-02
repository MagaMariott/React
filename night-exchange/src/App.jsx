import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { plugSound, ringOffSound } from "./audio.js";
import { buildExchange, callerById, callers, destinationById, destinations } from "./data.js";
import { loadDesk, loadLog, saveDesk, saveLog } from "./storage.js";

const BOARD_LIMIT = 4;

function shuffle(list) {
  const next = [...list];
  for (let index = next.length - 1; index > 0; index -= 1) {
    const swap = Math.floor(Math.random() * (index + 1));
    [next[index], next[swap]] = [next[swap], next[index]];
  }
  return next;
}

function freshCaller(waiting) {
  const open = callers.filter((caller) => !waiting.includes(caller.id));
  if (open.length === 0) return null;
  return open[Math.floor(Math.random() * open.length)].id;
}

function formatWhen(stamp) {
  return new Date(stamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

export default function App() {
  const saved = useMemo(() => loadDesk(), []);
  const [operator, setOperator] = useState(saved.operator);
  const [muted, setMuted] = useState(saved.muted);
  const [storm, setStorm] = useState(false);
  const [waiting, setWaiting] = useState(() => shuffle(callers).slice(0, BOARD_LIMIT).map((caller) => caller.id));
  const [ringingId, setRingingId] = useState(null);
  const [callerId, setCallerId] = useState(null);
  const [destId, setDestId] = useState(null);
  const [shown, setShown] = useState(0);
  const [log, setLog] = useState(() => loadLog());
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("all");
  const [clock, setClock] = useState(() => new Date());
  const boardRef = useRef(null);
  const waitingRef = useRef(waiting);
  const [cord, setCord] = useState("");
  waitingRef.current = waiting;

  useEffect(() => {
    saveDesk({ operator, muted });
  }, [operator, muted]);

  useEffect(() => {
    saveLog(log);
  }, [log]);

  useEffect(() => {
    const timer = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      const current = waitingRef.current;
      if (current.length >= BOARD_LIMIT) return;
      const nextId = freshCaller(current);
      if (!nextId) return;
      setRingingId(nextId);
      setWaiting((list) => (list.includes(nextId) ? list : [...list, nextId]));
    }, 14000);
    return () => clearInterval(timer);
  }, []);

  const exchange = useMemo(() => {
    const caller = callerById(callerId);
    const destination = destinationById(destId);
    if (!caller || !destination) return null;
    return buildExchange(caller, destination);
  }, [callerId, destId]);

  useEffect(() => {
    setShown(0);
    if (!exchange) return undefined;
    const timer = setInterval(() => {
      setShown((count) => {
        if (count >= exchange.lines.length) {
          clearInterval(timer);
          return count;
        }
        return count + 1;
      });
    }, 700);
    return () => clearInterval(timer);
  }, [exchange]);

  useLayoutEffect(() => {
    const board = boardRef.current;
    if (!board || !callerId || !destId) {
      setCord("");
      return undefined;
    }
    function draw() {
      const from = board.querySelector(`[data-jack="caller-${callerId}"]`);
      const to = board.querySelector(`[data-jack="dest-${destId}"]`);
      if (!from || !to) {
        setCord("");
        return;
      }
      const box = board.getBoundingClientRect();
      const start = from.getBoundingClientRect();
      const end = to.getBoundingClientRect();
      const x1 = start.left + start.width / 2 - box.left;
      const y1 = start.top + start.height / 2 - box.top;
      const x2 = end.left + end.width / 2 - box.left;
      const y2 = end.top + end.height / 2 - box.top;
      const sag = Math.min(140, Math.abs(x2 - x1) * 0.35 + 48);
      setCord(`M ${x1} ${y1} Q ${(x1 + x2) / 2} ${Math.max(y1, y2) + sag} ${x2} ${y2}`);
    }
    draw();
    const observer = new ResizeObserver(draw);
    observer.observe(board);
    window.addEventListener("resize", draw);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", draw);
    };
  }, [callerId, destId, waiting, storm]);

  function chooseCaller(id) {
    plugSound(muted);
    setCallerId((current) => (current === id ? null : id));
    setDestId(null);
    setRingingId((current) => (current === id ? null : current));
  }

  function chooseDestination(id) {
    if (!callerId) return;
    plugSound(muted);
    setDestId(id);
  }

  function pullCord() {
    plugSound(muted);
    setDestId(null);
  }

  function ringOff() {
    if (!exchange) return;
    const caller = callerById(callerId);
    const destination = destinationById(destId);
    ringOffSound(muted);
    setLog((current) => [
      {
        id: `${Date.now()}`,
        at: Date.now(),
        caller: caller.name,
        destination: destination.name,
        clear: exchange.clear,
        text: exchange.lines[exchange.lines.length - 1],
        operator: operator.trim() || "Night operator",
      },
      ...current,
    ].slice(0, 40));
    setWaiting((current) => current.filter((id) => id !== callerId));
    setCallerId(null);
    setDestId(null);
  }

  function removeEntry(id) {
    setLog((current) => current.filter((entry) => entry.id !== id));
  }

  const visibleLog = log.filter((entry) => {
    const haystack = `${entry.caller} ${entry.destination} ${entry.text}`.toLowerCase();
    const matchesQuery = haystack.includes(query.trim().toLowerCase());
    const matchesKind = kind === "all" || (kind === "clear" ? entry.clear : !entry.clear);
    return matchesQuery && matchesKind;
  });

  const clearCount = log.filter((entry) => entry.clear).length;
  const caller = callerById(callerId);
  const destination = destinationById(destId);

  return (
    <div className={storm ? "desk storm" : "desk"}>
      <header className="mast">
        <div>
          <p className="eyebrow">After midnight</p>
          <h1>Night Exchange</h1>
          <p className="lede">
            A city switchboard that opens when the ordinary lines go to bed. Patch a caller to a place before they hang up.
          </p>
        </div>
        <div className="plate">
          <label>
            Operator
            <input
              value={operator}
              onChange={(event) => setOperator(event.target.value)}
              placeholder="Your name on the card"
              maxLength={40}
            />
          </label>
          <p className="clock" aria-live="polite">
            {clock.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
          </p>
          <div className="row">
            <button type="button" onClick={() => setMuted((value) => !value)} aria-pressed={muted}>
              {muted ? "Sound off" : "Sound on"}
            </button>
            <button type="button" onClick={() => setStorm((value) => !value)} aria-pressed={storm}>
              {storm ? "Close the window" : "Storm over the river"}
            </button>
          </div>
        </div>
      </header>

      <section className="board" ref={boardRef}>
        <svg className="cord-layer" aria-hidden="true">
          {cord ? <path d={cord} /> : null}
        </svg>
        <div>
          <h2>Incoming</h2>
          <ul className="jacks">
            {waiting.map((id) => {
              const person = callerById(id);
              const selected = callerId === id;
              return (
                <li key={id}>
                  <button
                    type="button"
                    className={selected ? "jack selected" : ringingId === id ? "jack ringing" : "jack"}
                    data-jack={`caller-${id}`}
                    onClick={() => chooseCaller(id)}
                    aria-pressed={selected}
                  >
                    <span className="hole" />
                    <span>
                      <strong>{person.name}</strong>
                      <small>{person.about}</small>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
          {waiting.length === 0 ? <p className="quiet">The board is clear. Someone will dial.</p> : null}
        </div>

        <article className="talk">
          <h2>The pair</h2>
          {!caller ? <p className="quiet">Lift a cord. Choose a caller, then the place they are trying to reach.</p> : null}
          {caller && !destination ? (
            <p className="quiet">
              <strong>{caller.name}</strong> is on the cord. Choose a place on the right.
            </p>
          ) : null}
          {exchange ? (
            <>
              <p className={exchange.clear ? "seal clear" : "seal crossed"}>
                {exchange.clear ? "Clear line" : "Crossed wire"}
              </p>
              <p className="pair-names">
                {caller.name}
                <span> to </span>
                {destination.name}
              </p>
              <ul className="script">
                {exchange.lines.slice(0, shown).map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
              <div className="row">
                <button type="button" className="solid" onClick={ringOff} disabled={shown < exchange.lines.length}>
                  Ring off and log
                </button>
                <button type="button" onClick={pullCord}>
                  Pull the cord
                </button>
              </div>
            </>
          ) : null}
        </article>

        <div>
          <h2>Places</h2>
          <ul className="jacks">
            {destinations.map((place) => {
              const selected = destId === place.id;
              return (
                <li key={place.id}>
                  <button
                    type="button"
                    className={selected ? "jack selected" : "jack"}
                    data-jack={`dest-${place.id}`}
                    onClick={() => chooseDestination(place.id)}
                    disabled={!callerId}
                    aria-pressed={selected}
                  >
                    <span className="hole place" />
                    <span>
                      <strong>{place.name}</strong>
                      <small>{place.detail}</small>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      <section className="log">
        <div className="log-head">
          <div>
            <h2>Night book</h2>
            <p className="quiet">
              {log.length} {log.length === 1 ? "call" : "calls"} logged · {clearCount} clear · {log.length - clearCount} crossed
            </p>
          </div>
          <form className="filters" onSubmit={(event) => event.preventDefault()}>
            <label>
              Search
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Name or last line" />
            </label>
            <label>
              Line
              <select value={kind} onChange={(event) => setKind(event.target.value)}>
                <option value="all">All calls</option>
                <option value="clear">Clear lines</option>
                <option value="crossed">Crossed wires</option>
              </select>
            </label>
          </form>
        </div>
        {visibleLog.length === 0 ? <p className="quiet">Nothing in the book matches.</p> : null}
        <ul className="entries">
          {visibleLog.map((entry) => (
            <li key={entry.id} className={entry.clear ? "clear" : "crossed"}>
              <div>
                <p className="when">
                  {formatWhen(entry.at)} · {entry.operator}
                </p>
                <strong>
                  {entry.caller} → {entry.destination}
                </strong>
                <p>{entry.text}</p>
              </div>
              <button type="button" onClick={() => removeEntry(entry.id)}>
                Remove
              </button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
