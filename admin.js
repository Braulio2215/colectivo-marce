import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const SUPABASE_URL = "https://qouyjwgctcyvpakyfgnf.supabase.co";
const SUPABASE_KEY = "sb_publishable_FNrcFzIK4sqLBZlfuuEemw_nLt8-X8V";
const db = createClient(SUPABASE_URL, SUPABASE_KEY);

const pantallaLogin = document.getElementById("pantalla-login");
const panelCompleto = document.getElementById("panel-completo");
const inputEmail = document.getElementById("input-email");
const inputPass = document.getElementById("input-pass");
const btnEntrar = document.getElementById("btn-entrar");
const btnSalir = document.getElementById("btn-salir");

const formulario = document.getElementById("form-producto");
const listaAdmin = document.getElementById("lista-admin");
const botonGuardar = formulario.querySelector("button[type='submit']");

let idEditando = null;
let imagenActualEditando = "";

function abrirPanel() {
    pantallaLogin.style.display = "none";
    panelCompleto.style.display = "block";
    cargarInventario();
}

async function verificarAcceso() {
    btnEntrar.textContent = "Verificando...";
    const { data, error } = await db.auth.signInWithPassword({
        email: inputEmail.value,
        password: inputPass.value
    });

    btnEntrar.textContent = "Entrar al Panel";

    if (error) {
        alert("Correo o contraseña incorrectos");
    } else {
        abrirPanel();
    }
}

if (btnSalir) {
    btnSalir.addEventListener("click", async () => {
        await db.auth.signOut();
        location.reload();
    });
}

async function cargarInventario() {
    listaAdmin.innerHTML = "<p>Cargando productos desde la nube...</p>";

    const { data: productos, error } = await db
        .from("productos")
        .select("*")
        .order("id", { ascending: false });

    if (error) {
        alert("Error al cargar: " + error.message);
        return;
    }

    listaAdmin.innerHTML = "";

    productos.forEach((prod) => {
        const tarjeta = document.createElement("div");
        tarjeta.classList.add("tarjeta");

        tarjeta.innerHTML = `
            <img src="${prod.imagen}" alt="${prod.nombre}">
            <small>${prod.categoria}</small>
            <h3>${prod.nombre}</h3>
            <p>${prod.descripcion}</p>
            <span>${prod.precio}</span>
            <div style="display: flex; gap: 8px; margin-top: 10px;">
                <button class="btn-editar" style="flex: 1; background-color: #ffa500; color: white; border: none; border-radius: 5px; cursor: pointer;">Editar</button>
                <button class="btn-eliminar" style="flex: 1; background-color: #ff4d4d; color: white; border: none; border-radius: 5px; cursor: pointer;">Eliminar</button>
            </div>
        `;

        tarjeta.querySelector(".btn-editar").addEventListener("click", () => {
            document.getElementById("nombre").value = prod.nombre;
            document.getElementById("precio").value = prod.precio;
            document.getElementById("categoria").value = prod.categoria;
            document.getElementById("descripcion").value = prod.descripcion;

            imagenActualEditando = prod.imagen;
            idEditando = prod.id;
            botonGuardar.textContent = "Actualizar Producto";
            window.scrollTo({ top: 0, behavior: "smooth" });
        });

        tarjeta.querySelector(".btn-eliminar").addEventListener("click", async () => {
            const { error } = await db.from("productos").delete().eq("id", prod.id);
            if (!error) cargarInventario();
        });

        listaAdmin.appendChild(tarjeta);
    });
}

btnEntrar.addEventListener("click", verificarAcceso);
inputPass.addEventListener("keypress", (e) => {
    if (e.key === "Enter") verificarAcceso();
});

formulario.addEventListener("submit", async (e) => {
    e.preventDefault();
    botonGuardar.textContent = "Subiendo y guardando...";

    const archivoFoto = document.getElementById("imagen-archivo").files[0];
    let urlImagenFinal = imagenActualEditando;

    if (archivoFoto) {
        const nombreUnico = Date.now() + "-" + archivoFoto.name.replace(/\s+/g, "-");
        
        const { data, error } = await db.storage
            .from("fotos-productos")
            .upload(nombreUnico, archivoFoto);

        if (error) {
            alert("Error al subir la imagen: " + error.message);
            botonGuardar.textContent = "Guardar Producto";
            return;
        }

        const { data: datosUrl } = db.storage
            .from("fotos-productos")
            .getPublicUrl(nombreUnico);

        urlImagenFinal = datosUrl.publicUrl;
    }

    if (!urlImagenFinal) {
        alert("Por favor selecciona una foto para el producto.");
        botonGuardar.textContent = "Guardar Producto";
        return;
    }

    const datosProducto = {
        nombre: document.getElementById("nombre").value,
        precio: document.getElementById("precio").value,
        categoria: document.getElementById("categoria").value,
        imagen: urlImagenFinal,
        descripcion: document.getElementById("descripcion").value
    };

    if (idEditando === null) {
        await db.from("productos").insert([datosProducto]);
    } else {
        await db.from("productos").update(datosProducto).eq("id", idEditando);
        idEditando = null;
        imagenActualEditando = "";
    }

    botonGuardar.textContent = "Guardar Producto";
    formulario.reset();
    cargarInventario();
});

const { data: { session } } = await db.auth.getSession();
if (session) {
    abrirPanel();
}