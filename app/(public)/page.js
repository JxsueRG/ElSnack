import { getPublicData } from '@/lib/menu';
import MenuTabs from '@/components/MenuTabs';
import SiteEffects from '@/components/SiteEffects';

// La página se regenera cada 60 s, y al instante cuando editas el menú o los datos en el admin.
export const revalidate = 60;

function Wave({ from, to }) {
  const d = from === 'down'
    ? 'M0,30 C300,70 900,-10 1200,30 L1200,60 L0,60 Z'
    : 'M0,30 C300,-10 900,70 1200,30 L1200,60 L0,60 Z';
  return (
    <div className="wave">
      <svg viewBox="0 0 1200 60" preserveAspectRatio="none">
        <path d={d} style={{ fill: `var(--${to})` }} />
      </svg>
    </div>
  );
}

export default async function Home() {
  const { info, secciones } = await getPublicData();
  const wa = `https://wa.me/52${String(info.telefono).replace(/\D/g, '')}`;

  return (
    <>
      <SiteEffects />
      <div id="preloader"><img src="/images/logo.png" alt="Cargando..." /></div>

      <header className="site-header" id="siteHeader">
        <div className="container">
          <div className="brand">
            <img src="/images/logo.png" alt="Logo El Snack de Doña Chuy" />
            <span>El Snack<br />de Doña Chuy</span>
          </div>
          <button className="menu-toggle" id="menuToggle" aria-label="Abrir menú"><span></span><span></span><span></span></button>
          <nav className="main-nav" id="mainNav">
            <ul>
              <li><a href="#inicio" className="nav-link">Inicio</a></li>
              <li><a href="#porque" className="nav-link">Por qué nosotros</a></li>
              <li><a href="#menu" className="nav-link">Menú</a></li>
              <li><a href="#especialidades" className="nav-link">Especialidades</a></li>
              <li><a href="#nosotros" className="nav-link">Nosotros</a></li>
              <li><a href="#contacto" className="nav-link">Contacto</a></li>
            </ul>
          </nav>
          <a href="#menu" className="btn">Ver menú</a>
        </div>
      </header>

      <section className="hero" id="inicio">
        <div className="container">
          <img src="/images/logo.png" className="logo-grande" alt="El Snack de Doña Chuy" />
          <h1>{info.nombre}</h1>
          <p className="tagline">{info.mensaje_bienvenida}</p>
          <div className="actions">
            <a href="#menu" className="btn">Ver el menú</a>
            <a href={wa} target="_blank" rel="noopener noreferrer" className="btn outline">Pedir por WhatsApp</a>
          </div>
          <a href="#porque" className="scroll-hint">Descubre más<span className="chev">⌄</span></a>
        </div>
      </section>

      <div className="info-strip">
        <div className="item reveal">📍 <div><strong>Ubicación</strong>{info.direccion}</div></div>
        <div className="item reveal delay-1">🕒 <div><strong>{info.horario_semana}</strong>{info.horario_finde}</div></div>
        <div className="item reveal delay-2">📞 <div><strong>Reservas / Pedidos</strong>{info.telefono}</div></div>
      </div>

      <section className="section" id="porque">
        <div className="container">
          <div className="section-title reveal"><h2>¿Por qué elegirnos?</h2><div className="rule"></div></div>
          <div className="features-grid">
            <div className="feature-card reveal delay-1"><div className="icon">🌿</div><h4>Ingredientes frescos</h4><p>Preparamos cada platillo al momento, con ingredientes frescos y de calidad.</p></div>
            <div className="feature-card reveal delay-2"><div className="icon">🍳</div><h4>Sabor casero</h4><p>Recetas tradicionales con el toque de casa que solo Doña Chuy sabe dar.</p></div>
            <div className="feature-card reveal delay-3"><div className="icon">⏱️</div><h4>Servicio rápido</h4><p>Pide en mesa o para llevar y disfruta sin largas esperas.</p></div>
            <div className="feature-card reveal delay-4"><div className="icon">💛</div><h4>Ambiente familiar</h4><p>Un lugar cómodo y acogedor para desayunar o comer en buena compañía.</p></div>
          </div>
        </div>
      </section>

      <Wave from="down" to="crema-osc" />

      <section className="section" id="menu" style={{ background: 'var(--crema-osc)', paddingTop: 20 }}>
        <div className="container">
          <div className="section-title reveal"><h2>Nuestro Menú</h2><div className="rule"></div></div>
          <MenuTabs secciones={secciones} />
        </div>
      </section>

      <Wave from="up" to="crema" />

      <section className="section" id="especialidades">
        <div className="container">
          <div className="section-title reveal"><h2>Especialidades de la casa</h2><div className="rule"></div></div>
          <div className="especialidades-grid">
            <div className="especialidad-card reveal delay-1"><span className="emoji">🥪</span><h4>Croissant especial de la casa</h4><p>Pierna con adóbera, lechuga, germinado, aguacate y jitomate.</p><span className="precio-tag">$100</span></div>
            <div className="especialidad-card reveal delay-2"><span className="emoji">🍫</span><h4>Chilaquiles divorciados</h4><p>Rojos y verdes juntos, con la proteína que más te guste.</p><span className="precio-tag">Desde $85</span></div>
            <div className="especialidad-card reveal delay-3"><span className="emoji">🍓</span><h4>Acaí bowl</h4><p>Con granola, plátano, fresas, frutos rojos y miel.</p><span className="precio-tag">$85</span></div>
            <div className="especialidad-card reveal delay-4"><span className="emoji">🧇</span><h4>Waffles con frutos rojos</h4><p>Crujientes por fuera, esponjosos por dentro, con 2 toppings a elegir.</p><span className="precio-tag">$80</span></div>
          </div>
        </div>
      </section>

      <Wave from="down" to="crema-osc" />

      <section className="section" id="nosotros" style={{ background: 'var(--crema-osc)' }}>
        <div className="container about">
          <div className="reveal">
            <h2>Sobre nosotros</h2>
            <p>{info.mensaje_bienvenida}</p>
            <p>En <strong>{info.nombre}</strong> preparamos cada platillo con ingredientes frescos y mucho cariño, como en casa. Desde desayunos tradicionales hasta snacks y bebidas para cualquier momento del día.</p>
          </div>
          <img className="reveal-zoom delay-1" src="/images/logo.png" alt="El Snack de Doña Chuy" style={{ maxWidth: 320, margin: '0 auto' }} />
        </div>
      </section>

      <Wave from="up" to="crema" />

      <section className="section" id="contacto">
        <div className="container">
          <div className="section-title reveal"><h2>Contacto y Horarios</h2><div className="rule"></div></div>
          <div className="contact-grid">
            <div className="contact-card reveal delay-1">
              <h4>🕒 Horario</h4>
              <p>{info.horario_semana}<br />{info.horario_finde}</p>
              <h4>📞 Teléfono</h4>
              <p>{info.telefono}</p>
              {info.direccion ? (<><h4>📍 Ubicación</h4><p>{info.direccion}</p></>) : null}
            </div>
            <div className="contact-card reveal delay-2">
              <h4>💬 Pide para llevar</h4>
              <p>Escríbenos directo por WhatsApp y prepara tu pedido antes de llegar.</p>
              <a href={wa} target="_blank" rel="noopener noreferrer" className="btn">Escribir por WhatsApp</a>
              {(info.facebook || info.instagram) ? (
                <p style={{ marginTop: 14 }}>
                  {info.facebook ? <a href={info.facebook} target="_blank" rel="noopener noreferrer" style={{ marginRight: 14, fontWeight: 600 }}>Facebook</a> : null}
                  {info.instagram ? <a href={info.instagram} target="_blank" rel="noopener noreferrer" style={{ fontWeight: 600 }}>Instagram</a> : null}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      <footer>
        <div className="container">
          <p><strong>{info.nombre}</strong> &mdash; {info.telefono}</p>
          <p>{info.horario_semana} · {info.horario_finde}</p>
          <a className="admin-link" href="/admin/login">Acceso administrativo</a>
        </div>
      </footer>

      <a href={wa} target="_blank" rel="noopener noreferrer" className="whatsapp-float" aria-label="WhatsApp">📱</a>
      <div className="back-top" id="backTop" aria-label="Subir">↑</div>
    </>
  );
}
