type HeroProps = {
  title: string;
  description: string;
};

function Hero({ title, description }: HeroProps) {
  return (
    <section className="hero">
      <h2>{title}</h2>
      <p>{description}</p>
    </section>
  );
}

export default Hero;
