import { useCallback } from "react";
import { PageContainer } from "../components/shared/PageContainer";
import { Section } from "../components/shared/Section";
import meHeroImg from "../assets/brand/Me-hero-logo.png";

export function HomePage() {
  const scrollToTimeline = useCallback(() => {
    document.getElementById("timeline")?.scrollIntoView({ behavior: "smooth" });
  }, []);

  return (
    <>
      <section className="home-hero" aria-label="Welcome">
        <div className="home-hero__grid">
          <div className="home-hero__copy">
            <p className="home-hero__eyebrow">Portfolio</p>
            <h1 className="home-hero__title">Vitaj na mojej stránke</h1>
            <p className="home-hero__lead">
              Som Bubinoo — tu zdieľam projekty, highlighty z práce a občas aj niečo na
              uvoľnenie. Celý tento web je akýsi rozcestník: čo robím, čo ma baví a kam
              smerujem.
            </p>
            <p className="home-hero__muted">
              Nižšie nájdeš časovú os života a kariéry; footer je až po nej.
            </p>
          </div>

          <div className="home-hero__visual">
            <div className="home-hero__stage">
              <div className="home-hero__dock">
                <div className="home-hero__figure">
                  <img
                    src={meHeroImg}
                    alt="Ilustrácia / logo autora portfólia"
                    className="home-hero__img"
                    decoding="async"
                  />
                </div>
                <div className="home-hero__shelf" aria-hidden />
              </div>
            </div>
          </div>
        </div>

        <button
          type="button"
          className="home-hero__scroll-cue"
          onClick={scrollToTimeline}
          aria-label="Posunúť na sekciu Life & Career"
        >
          <span className="home-hero__scroll-cue-icon" aria-hidden />
        </button>
      </section>

      <PageContainer className="home-below">
        <Section id="timeline" title="Life & Career">
          <p>Timeline section placeholder…</p>
        </Section>
      </PageContainer>
    </>
  );
}
