"use client";

import Link from "next/link";
import { useState } from "react";
import { Cosmos } from "../components/Cosmos";
import { SiteHeader } from "../components/SiteHeader";
import { SiteFooter } from "../components/SiteFooter";
import { useLanguage } from "../lib/i18n/LanguageContext";

const fragments = {
  "es": {
    "number": "Fragmento 01",
    "title": "No sos una forma fija",
    "prompt": "¿Qué forma de nombrarte empezaste a confundir con todo lo que sos?",
    "titleNote": "Una distinción sobre el ego",
    "note": "En Metalkimia, el ego es el sistema agente: el punto de experiencia singular que puede elegir su configuración. La egopersona es la interfaz a través de la cual experimenta. La fusión es parte de la experiencia, pero no implica que sean lo mismo.",
    "body": [
      "Antes de poder decir «yo soy», el mundo ya había empezado a nombrarnos.",
      "De esas palabras, miradas, silencios y respuestas nace una primera forma de reconocernos: ese pequeño yo desde el que empezamos a percibir, elegir y actuar.",
      "Ese yo es la egopersona: la interfaz que se configura para experimentar. El ego es el sistema agente que puede reconocer y reconfigurar esa interfaz.",
      "Con el tiempo, una configuración puede volverse tan conocida que empezamos a confundirla con todo lo que somos: una historia, un rol, una profesión, un cuerpo, un diagnóstico o una manera de vincularnos.",
      "Ahí aparece la fragmentación. No porque la forma sea falsa, sino porque deja de ser una forma entre otras alternativas y se convierte en una definición total.",
      "La libertad no consiste en negar la forma. Consiste en verla, habitarla y reconocer que puede transformarse.",
      "Una misma intención puede encontrar una palabra, una imagen, una voz, una experiencia, una herramienta, un sistema o una combinación de lenguajes.",
      "Por eso no busco darte una respuesta cerrada ni decirte quién tenés que ser. Busco ampliar el campo para que puedas reconocer alternativas que no veías cuando parecía que solo había dos opciones.",
      "Cuando aparecen más alternativas, la elección recupera grados. Podés ajustar la expresión y el contexto donde ocurre sin tener que ajustarte vos a una forma que ya no te alcanza.",
      "La integración aparece cuando una forma deja de sentirse como una jaula y empieza a funcionar como un cauce: situado, temporal, propio.",
      "Eso es lo que intento construir: formas de mirar e intervenir la realidad para que aquello que necesita expresarse pueda encontrar un cauce, llegar y transformarse."
    ],
    "close": [
      "La forma tiene forma hasta que se integra.",
      "No confundas lo que expresás con lo que sos."
    ],
    "read": "Leer el fragmento",
    "hide": "Cerrar el fragmento"
  },
  "en": {
    "number": "Fragment 01",
    "title": "You are not a fixed form",
    "prompt": "What way of naming yourself have you begun to mistake for all that you are?",
    "titleNote": "A distinction about ego",
    "note": "In Metalkimia, ego is the agent system: the singular point of experience that can choose its configuration. The ego-persona is the interface through which it experiences. Fusion is part of experience, but they are not the same.",
    "body": [
      "Before we could say “I am,” the world had already begun to name us.",
      "From those words, looks, silences, and responses comes an early way of recognizing ourselves: the little self from which we begin to perceive, choose, and act.",
      "That self is the ego-persona: the interface configured for experience. Ego is the agent system that can recognize and reconfigure that interface.",
      "Over time, a configuration can become so familiar that we mistake it for all that we are: a story, a role, a profession, a body, a diagnosis, or a way of relating.",
      "That is where fragmentation appears. Not because the form is false, but because it stops being one form among others and becomes a total definition.",
      "Freedom doesn’t mean denying the form. It means seeing it, inhabiting it, and recognizing that it can change.",
      "The same intention can find expression in a word, an image, a voice, an experience, a tool, a system, or a combination of languages.",
      "That’s why I don’t set out to give you a final answer or tell you who you should be. I want to widen the field so you can notice alternatives you couldn’t see when it seemed there were only two options.",
      "When more alternatives appear, choice regains its degrees. You can adjust the expression and the context in which it takes place without having to fit yourself into a form that no longer serves you.",
      "Integration appears when a form stops feeling like a cage and starts working as a channel: situated, temporary, and your own.",
      "That’s what I try to build: ways to look at and intervene in reality so that what needs to be expressed can find a channel, reach others, and change."
    ],
    "close": [
      "Form has form until it is integrated.",
      "Don’t confuse what you express with who you are."
    ],
    "read": "Read the fragment",
    "hide": "Close the fragment"
  }
};

export default function BitacoraPage() {
  const { t, locale } = useLanguage();
  const entry = fragments[locale];
  const [open, setOpen] = useState(false);

  const playThresholdSound = () => {
    const AudioContextClass = window.AudioContext;
    if (!AudioContextClass) return;

    const context = new AudioContextClass();
    const master = context.createGain();
    master.gain.setValueAtTime(0.0001, context.currentTime);
    master.gain.exponentialRampToValueAtTime(0.12, context.currentTime + 0.16);
    master.gain.exponentialRampToValueAtTime(0.0001, context.currentTime + 3.8);
    master.connect(context.destination);

    [220, 277.18, 329.63, 440].forEach((frequency, index) => {
      const oscillator = context.createOscillator();
      const voice = context.createGain();
      const begins = context.currentTime + index * 0.34;
      oscillator.type = index % 2 === 0 ? "sine" : "triangle";
      oscillator.frequency.setValueAtTime(frequency, begins);
      oscillator.detune.setValueAtTime(index % 2 === 0 ? -5 : 5, begins);
      voice.gain.setValueAtTime(0.0001, begins);
      voice.gain.exponentialRampToValueAtTime(0.22, begins + 0.22);
      voice.gain.exponentialRampToValueAtTime(0.0001, begins + 2.45);
      oscillator.connect(voice);
      voice.connect(master);
      oscillator.start(begins);
      oscillator.stop(begins + 2.55);
    });

    window.setTimeout(() => void context.close(), 4100);
  };

  const toggleMessage = () => {
    if (!open) playThresholdSound();
    setOpen((value) => !value);
  };

  return (
    <>
      <Cosmos />
      <SiteHeader />
      <main className="rd-editorial-page">
        <section className="page-hero">
          <div className="container">
            <nav className="breadcrumb">
              <Link href="/">{t.nav.inicio}</Link>
              <span className="sep">/</span>
              <span className="current">{t.bitacora.title}</span>
            </nav>
            <h1>{t.bitacora.title}</h1>
          </div>
        </section>

        <section className="page-body">
          <div className="container">
            <p>{t.bitacora.intro}</p>
            <article className={`fragment-card fragment-message${open ? " is-open" : ""}`}>
              <span className="fragment-orbit" aria-hidden="true" />
              <p className="fragment-label">{entry.number}</p>
              <h2>{entry.title}</h2>
              <blockquote>{entry.prompt}</blockquote>

              <div className="fragment-reveal" id="bitacora-fragmento-01" aria-hidden={!open} inert={!open}>
                <div className="fragment-prose">
                  {locale === "es" && (
                    <figure className="fragment-epigraph">
                      <blockquote>«…la comprensión de “yo soy” que es anterior a “yo soy esto” o “yo soy aquello”.»</blockquote>
                      <figcaption>Eckhart Tolle, <cite>El poder del ahora</cite>, cap. 1.</figcaption>
                    </figure>
                  )}
                  {entry.body.map((paragraph, index) => (
                    <div key={index}>
                      <p>{paragraph}</p>
                      {index === 2 && (
                        <details className="rd-about-more">
                          <summary>{entry.titleNote}</summary>
                          <p>{entry.note}</p>
                        </details>
                      )}
                    </div>
                  ))}
                  <p className="fragment-closing">{entry.close[0]}<br />{entry.close[1]}</p>
                </div>
              </div>

              <div className="fragment-footer">
                <p className="fragment-source">{t.bitacora.source}</p>
                <button
                  type="button"
                  className="fragment-toggle"
                  aria-expanded={open}
                  aria-controls="bitacora-fragmento-01"
                  onClick={toggleMessage}
                >
                  {open ? entry.hide : entry.read}
                  <span aria-hidden="true">{open ? "↑" : "↓"}</span>
                </button>
              </div>
            </article>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
