import { useEffect, useState } from 'react';

const LINES = [
  'Boa, Lume! Vamos nessa! 🚀',
  'Estou aprendendo junto com você! 📚',
  'Lume, esse passo foi legal! Qual é o próximo?',
  'Quanto mais a gente explora, mais entende de investir pelo mundo! 🌍',
  'Dica da Lina: leia com calma e teste no celular! 📱',
  'Estamos indo muito bem! Siga a seta, Lume está guiando. ➡️',
];

/** Lina acompanha a jornada: reage, em um balão, a cada novo passo explicado pelo Lume (só na versão Glina). */
export default function LinaDock({ step }: { step: number }) {
  const [show, setShow] = useState(false);
  useEffect(() => {
    setShow(false);
    const a = setTimeout(() => setShow(true), 4500);
    const b = setTimeout(() => setShow(false), 12000);
    return () => { clearTimeout(a); clearTimeout(b); };
  }, [step]);
  if (!show) return null;
  return (
    <div className="lina-dock" role="status" aria-live="polite">
      <div className="lina-mini" aria-hidden="true"><video className="lina-video" autoPlay muted loop playsInline preload="auto" poster="/lina/poster.jpg"><source src="/lina/ola.webm" type="video/webm" /><source src="/lina/ola.mp4" type="video/mp4" /></video></div>
      <div className="lina-say"><b>Lina:</b> {LINES[step % LINES.length]}</div>
    </div>
  );
}
