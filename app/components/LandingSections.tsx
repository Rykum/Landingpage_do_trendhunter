export default function LandingSections(): React.JSX.Element {
  return (
    <>
      <section id="vision" data-testid="landing-section-vision">
        <p>Interface sensorial</p>
        <h2>A matÃ©ria encontra o movimento</h2>
        <p>Uma linguagem visual que faz profundidade, luz e intenÃ§Ã£o parecerem uma sÃ³ coisa.</p>
      </section>

      <section id="features" data-testid="landing-section-features">
        <article>
          <h3>RefraÃ§Ã£o controlada</h3>
          <p>A luz orienta o olhar sem interromper a leitura.</p>
        </article>
        <article>
          <h3>Movimento responsivo</h3>
          <p>Cada gesto responde com ritmo e precisÃ£o.</p>
        </article>
        <article>
          <h3>Profundidade sem ruÃ­do</h3>
          <p>Camadas que revelam o essencial em cada superfÃ­cie.</p>
        </article>
      </section>

      <section id="experience" data-testid="landing-section-experience">
        <ol>
          <li>01 Ver</li>
          <li>02 Sentir</li>
          <li>03 AvanÃ§ar</li>
        </ol>
      </section>

      <section id="contact" data-testid="landing-section-contact">
        <h2>Pronto para atravessar a superfÃ­cie?</h2>
        <a href="mailto:hello@lumen.studio">Iniciar uma conversa</a>
      </section>
    </>
  );
}
