import AuroraCanvasLoader from "./AuroraCanvasLoader";

export default function HomePage() {
  return (
    <main>
      <section
        style={{
          position: "relative",
          width: "100%",
          height: "calc(100vh - 60px)",
          overflow: "hidden",
          background: "#020b0a",
        }}
      >
        {/* Animated shader background */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            zIndex: 0,
          }}
        >
          <AuroraCanvasLoader />
        </div>

        {/* Hero content */}
        <div
          style={{
            position: "relative",
            zIndex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            textAlign: "center",
            height: "100%",
            padding: "24px",
            color: "#ffffff",
            pointerEvents: "none",
          }}
        >
          <p
            style={{
              color: "#8ee8c1",
              fontSize: "14px",
              letterSpacing: "3px",
              textTransform: "uppercase",
              marginBottom: "20px",
            }}
          >
            Welcome to my creative space
          </p>
          <h1
            style={{
              fontSize: "clamp(42px, 7vw, 84px)",
              lineHeight: 1.05,
              fontWeight: 700,
              maxWidth: "900px",
              margin: "0 0 24px",
            }}
          >
            Turning ideas into intelligent experiences.
          </h1>
          <p
            style={{
              fontSize: "clamp(16px, 2vw, 20px)",
              lineHeight: 1.7,
              color: "#c4d5d0",
              maxWidth: "600px",
              margin: "0 0 32px",
            }}
          >
            Exploring the intersection of design, technology, and artificial
            intelligence to create meaningful digital products.
          </p>
          <a
            href="/sneaker-studio"
            style={{
              pointerEvents: "auto",
              display: "inline-block",
              padding: "14px 28px",
              borderRadius: "999px",
              background: "#8ee8c1",
              color: "#06251b",
              fontWeight: 600,
              textDecoration: "none",
            }}
          >
            Explore my work
          </a>
        </div>
      </section>
    </main>
  );
}
