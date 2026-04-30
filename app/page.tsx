import Link from "next/link";

export default function Home() {
  return (
    <div className="home">
      <nav className="home-nav">
        <Link href="/" className="home-nav__brand">
          Super Easy
        </Link>
        <ul className="home-nav__links">
          <li><a href="#how-it-works">How it works</a></li>
          <li><a href="#why">Why us</a></li>
          <li><a href="#faq">FAQ</a></li>
        </ul>
        <Link href="/start" className="home-nav__cta">
          Get started →
        </Link>
      </nav>

      <section className="home-hero">
        <h1>
          Get a simple, customized website
          <br />
          in <span className="italic marker">5 minutes.</span>
        </h1>
        <p className="home-hero__lede">
          Tell us about your business and drop in a few photos. We design and build a custom one-page
          website, then deploy it to your domain. No tools to learn, no subscription, no fuss.
        </p>
        <div className="home-hero__cta-row">
          <Link href="/start" className="btn-primary">Get started →</Link>
          <a href="#how-it-works" className="btn-secondary">See how it works</a>
        </div>
        <p className="home-hero__fineprint">
          One-time payment · refunded if generation fails · live on your domain
        </p>
      </section>

      <section id="how-it-works" className="home-section">
        <h2 className="home-section__heading">
          From form to live site, <span className="italic">in 3 simple steps.</span>
        </h2>
        <p className="home-section__sub">
          No software to learn. No tools to configure. We handle the design, build, and deploy.
        </p>
        <div className="home-steps">
          <article className="home-step">
            <p className="home-step__number">01</p>
            <h3 className="home-step__title">Tell us about your business</h3>
            <p className="home-step__body">
              Name, location, a few photos, and a sense of the vibe. Takes about three minutes.
            </p>
          </article>
          <article className="home-step">
            <p className="home-step__number">02</p>
            <h3 className="home-step__title">We design your website</h3>
            <p className="home-step__body">
              You'll get a custom one-page website in your inbox, usually in five minutes or less.
              Built around your business, not a template.
            </p>
          </article>
          <article className="home-step">
            <p className="home-step__number">03</p>
            <h3 className="home-step__title">We deploy it to your domain</h3>
            <p className="home-step__body">
              Within 24 hours of your site being ready, we push it live on your own domain. No
              servers to set up, no DNS to wrangle.
            </p>
          </article>
        </div>
      </section>

      <section id="why" className="home-section">
        <h2 className="home-section__heading">
          Built for owners who'd rather <span className="italic">run their business.</span>
        </h2>
        <p className="home-section__sub">
          You don't want to learn Webflow. You don't want a $29-a-month subscription forever. You
          want a website that just exists.
        </p>
        <div className="home-why">
          <article className="home-why-card home-why-card--orange">
            <span className="home-why-card__tag">No subscription</span>
            <h3 className="home-why-card__title">
              No recurring fees, <span className="italic">ever.</span>
            </h3>
            <p className="home-why-card__body">
              One payment of $49. Yours forever. We're not in the business of monthly hostage-taking
              — your site stays yours, on your domain, for as long as you want it.
            </p>
          </article>
          <article className="home-why-card home-why-card--cream">
            <span className="home-why-card__tag">No learning curve</span>
            <h3 className="home-why-card__title">
              No tools to <span className="italic">learn.</span>
            </h3>
            <p className="home-why-card__body">
              You don't open Webflow, Squarespace, or a CMS. We send you a finished site. Want a
              change later? Reply to the email. Real humans answer.
            </p>
          </article>
          <article className="home-why-card home-why-card--yellow">
            <span className="home-why-card__tag">Risk-free</span>
            <h3 className="home-why-card__title">
              Refund if it <span className="italic">fails.</span>
            </h3>
            <p className="home-why-card__body">
              If our generator can't produce three solid concepts for your business, you're
              automatically refunded. No tickets, no chasing — the system handles it.
            </p>
          </article>
        </div>
      </section>

      <section id="faq" className="home-section">
        <h2 className="home-section__heading">
          Common <span className="italic">questions.</span>
        </h2>
        <div className="home-faq">
          <div className="home-faq__item">
            <h3 className="home-faq__q">What do I actually get?</h3>
            <p className="home-faq__a">
              A finished, custom-designed one-page website for your business, deployed to your
              domain. We handle the design, build, and hosting. You don't touch any tools.
            </p>
          </div>
          <div className="home-faq__item">
            <h3 className="home-faq__q">How long does it take?</h3>
            <p className="home-faq__a">
              About five minutes from form submission to your custom website landing in your
              inbox. We deploy to your domain within 24 hours after that.
            </p>
          </div>
          <div className="home-faq__item">
            <h3 className="home-faq__q">Do I need any tools or accounts?</h3>
            <p className="home-faq__a">
              Just a domain name. No Webflow account, no CMS login, no software to install. We
              send a finished site live on your domain — that's it.
            </p>
          </div>
          <div className="home-faq__item">
            <h3 className="home-faq__q">Can I request changes?</h3>
            <p className="home-faq__a">
              Yes. Reply to the email when your site arrives — let us know what you'd like
              tweaked (copy, photo placement, accent colors) and we'll fold it in before we
              deploy. We aim to keep the back-and-forth short.
            </p>
          </div>
          <div className="home-faq__item">
            <h3 className="home-faq__q">Do I own the website?</h3>
            <p className="home-faq__a">
              Yes. Lives on your domain. You can move it, edit it, or replace it anytime. No
              lock-in, no platform fees.
            </p>
          </div>
        </div>
      </section>

      <footer className="home-footer">
        <div className="home-footer__inner">
          <div>
            <Link href="/" className="home-footer__brand">Super Easy</Link>
            <p className="home-footer__tag">
              Custom one-page websites for small businesses. Five minutes, $49, on your domain.
            </p>
          </div>
          <div className="home-footer__col">
            <h4>Product</h4>
            <ul>
              <li><a href="#how-it-works">How it works</a></li>
              <li><a href="#why">Why us</a></li>
              <li><a href="#faq">FAQ</a></li>
            </ul>
          </div>
          <div className="home-footer__col">
            <h4>Get started</h4>
            <ul>
              <li><Link href="/start">Get started</Link></li>
              <li><a href="mailto:hello@supereasywebsites.co">hello@supereasywebsites.co</a></li>
            </ul>
          </div>
        </div>
        <div className="home-footer__legal">
          <span>© {new Date().getFullYear()} Super Easy</span>
          <span>supereasywebsites.co</span>
        </div>
      </footer>
    </div>
  );
}
