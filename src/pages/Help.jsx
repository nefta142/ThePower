import "./Help.css";

function Help() {
    const helpUrl = "/help/Manual%20de%20usuario%20-%20ThePower.html";

    return (
        <main className="help-page">
            <section className="help-header">
                <h1>Centro de ayuda</h1>

                <p>
                    Consulta el manual de usuario de ThePower
                    para aprender a utilizar todas las funciones
                    de la aplicación.
                </p>
            </section>

            <section
                className="help-content"
                aria-label="Manual de usuario de ThePower"
            >
                <iframe
                    src={helpUrl}
                    title="Manual de usuario de ThePower"
                    className="help-iframe"
                />
            </section>

            <p className="help-external">
                ¿No puedes visualizar el manual?{" "}
                <a
                    href={helpUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                >
                    Abrir ayuda en una pestaña nueva
                </a>
            </p>
        </main>
    );
}

export default Help;