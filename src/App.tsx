import { useState, type CSSProperties } from 'react';

type Mood = {
  name: string;
  color: string;
  softColor: string;
  imageSrc: string;
};

const moods: Mood[] = [
  { name: 'Happy', color: '#FFD76A', softColor: '#FFF0A8', imageSrc: '/assets/moods/happy.png' },
  { name: 'Sad', color: '#629BFF', softColor: '#A9C6FF', imageSrc: '/assets/moods/sad.png' },
  { name: 'Angry', color: '#FF315F', softColor: '#FF8CAC', imageSrc: '/assets/moods/angry.png' },
  { name: 'Calm', color: '#62D99A', softColor: '#B5EDD0', imageSrc: '/assets/moods/calm.png' },
  { name: 'Tired', color: '#A98AFF', softColor: '#D2C1FF', imageSrc: '/assets/moods/tired.png' },
  { name: 'Neutral', color: '#F2F0EC', softColor: '#FFFFFF', imageSrc: '/assets/moods/neutral.png' },
];

function OctopusLamp({ mood }: { mood: Mood }) {
  return (
    <div
      className="lamp-stage"
      style={
        {
          '--mood-color': mood.color,
          '--mood-soft': mood.softColor,
        } as CSSProperties
      }
      aria-label={`${mood.name} mood octopus lamp`}
      role="img"
    >
      <div className="lamp-glow" />
      <div className="product-image-wrap">
        <img
          key={mood.name}
          className="product-image"
          src={mood.imageSrc}
          alt=""
        />
      </div>
    </div>
  );
}

export default function App() {
  const [selectedMood, setSelectedMood] = useState(moods[0]);

  return (
    <main className="app-shell" style={{ '--accent': selectedMood.color } as CSSProperties}>
      <div className="ambient ambient-top" />
      <div className="ambient ambient-bottom" />

      <div className="content">
        <header className="site-header">
          <a className="wordmark" href="#" aria-label="Mootopus home">
            <span className="brand-star" aria-hidden="true">✦</span>
            MOOTOPUS
          </a>
          <span className="edition">MOOD LAMP</span>
        </header>

        <section className="hero">
          <OctopusLamp mood={selectedMood} />

          <div className="question-block">
            <span className="eyebrow">CHOOSE YOUR FEELING</span>
            <h1>How are you feeling today?</h1>
          </div>
        </section>

        <section className="mood-picker" aria-label="Choose your mood">
          <div className="mood-grid">
            {moods.map((mood) => {
              const active = selectedMood.name === mood.name;
              return (
                <button
                  className={`mood-button${active ? ' active' : ''}`}
                  key={mood.name}
                  onClick={() => setSelectedMood(mood)}
                  aria-pressed={active}
                >
                  <span className="mood-indicator" />
                  <span>{mood.name}</span>
                </button>
              );
            })}
          </div>
        </section>

        <footer className="mood-status" aria-live="polite">
          <div>
            <span className="status-label">TODAY'S MOOD</span>
            <p>{selectedMood.name}</p>
          </div>
          <div className="status-orb" />
        </footer>
      </div>
    </main>
  );
}
