import { useEffect, useState, type CSSProperties } from 'react';
import { supabase } from './lib/supabase';

type Mood = {
  name: string;
  color: string;
  softColor: string;
  imageSrc: string;
  red: number;
  green: number;
  blue: number;
};

type MoodRecord = {
  mood: string | null;
  red: number | null;
  green: number | null;
  blue: number | null;
};

const moods: Mood[] = [
  { name: 'Happy', color: '#FFD76A', softColor: '#FFF0A8', imageSrc: `${import.meta.env.BASE_URL}assets/moods/happy.png`, red: 255, green: 215, blue: 106 },
  { name: 'Sad', color: '#629BFF', softColor: '#A9C6FF', imageSrc: `${import.meta.env.BASE_URL}assets/moods/sad.png`, red: 98, green: 155, blue: 255 },
  { name: 'Angry', color: '#FF315F', softColor: '#FF8CAC', imageSrc: `${import.meta.env.BASE_URL}assets/moods/angry.png`, red: 255, green: 49, blue: 95 },
  { name: 'Calm', color: '#62D99A', softColor: '#B5EDD0', imageSrc: `${import.meta.env.BASE_URL}assets/moods/calm.png`, red: 98, green: 217, blue: 154 },
  { name: 'Tired', color: '#A98AFF', softColor: '#D2C1FF', imageSrc: `${import.meta.env.BASE_URL}assets/moods/tired.png`, red: 169, green: 138, blue: 255 },
  { name: 'Neutral', color: '#F2F0EC', softColor: '#FFFFFF', imageSrc: `${import.meta.env.BASE_URL}assets/moods/neutral.png`, red: 242, green: 240, blue: 236 },
];

function findMood(record: MoodRecord): Mood | undefined {
  return moods.find((mood) => mood.name.toLowerCase() === record.mood?.toLowerCase())
    ?? moods.find((mood) => mood.red === record.red && mood.green === record.green && mood.blue === record.blue);
}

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
  const [status, setStatus] = useState({ message: 'Loading latest mood...', isError: false });

  useEffect(() => {
    let active = true;
    const channel = supabase
      .channel('moods-live-updates')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'moods' }, (payload) => {
        const mood = findMood(payload.new as MoodRecord);
        if (active && mood) {
          setSelectedMood(mood);
          setStatus({ message: 'Updated in real time', isError: false });
        }
      })
      .subscribe();

    const loadLatestMood = async () => {
      const { data, error } = await supabase
        .from('moods')
        .select('mood, red, green, blue')
        .order('created_at', { ascending: false })
        .limit(1)
        .maybeSingle();

      if (!active) return;
      if (error) {
        setStatus({ message: "Couldn't load latest mood", isError: true });
        return;
      }

      if (data) {
        const mood = findMood(data);
        if (mood) setSelectedMood(mood);
      }
      setStatus({ message: 'Ready to save', isError: false });
    };

    void loadLatestMood();
    return () => {
      active = false;
      void supabase.removeChannel(channel);
    };
  }, []);

  const saveMood = async (mood: Mood) => {
    setSelectedMood(mood);
    setStatus({ message: 'Saving mood...', isError: false });

    try {
      const { error } = await supabase.from('moods').insert({
        mood: mood.name,
        red: mood.red,
        green: mood.green,
        blue: mood.blue,
      });

      setStatus(error
        ? { message: "Couldn't save mood", isError: true }
        : { message: 'Mood saved', isError: false });
    } catch {
      setStatus({ message: "Couldn't save mood", isError: true });
    }
  };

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
                  onClick={() => void saveMood(mood)}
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
            <span className={`status-label mood-save-status${status.isError ? ' error' : ''}`} role="status">
              {status.message}
            </span>
          </div>
          <div className="status-orb" />
        </footer>
      </div>
    </main>
  );
}
