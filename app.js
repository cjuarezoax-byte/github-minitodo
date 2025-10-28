// == Configura tus credenciales de Supabase ==
// Reemplaza estos valores con los de tu proyecto (Project Settings → API)
const SUPABASE_URL = "https://gaahbqetqrwqkgeoeepw.supabase.co";
const SUPABASE_ANON_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImdhYWhicWV0cXJ3cWtnZW9lZXB3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjE2ODQwMjksImV4cCI6MjA3NzI2MDAyOX0.BBe0kyqmofOROFJ97MtscjwLIp7SZFyV89pKsdlwYQs";

// Cliente global
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Elementos del DOM
const $email = document.querySelector('#email');
const $btnMagic = document.querySelector('#btn-magic');
const $btnSignout = document.querySelector('#btn-signout');
const $whenOut = document.querySelector('#when-signed-out');
const $whenIn = document.querySelector('#when-signed-in');
const $whoami = document.querySelector('#whoami');

const $taskForm = document.querySelector('#task-form');
const $taskInput = document.querySelector('#task-input');
const $taskList = document.querySelector('#task-list');
const $taskTpl = document.querySelector('#task-item-tpl');
const $showDone = document.querySelector('#show-done');
const $btnRefresh = document.querySelector('#btn-refresh');
const $newTaskSection = document.querySelector('#new-task');

let currentUser = null;

// ---- Auth (magic link) ----
$btnMagic.addEventListener('click', async () => {
  const email = $email.value.trim();
  if (!email) { alert('Escribe tu correo.'); return; }

  const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: window.location.href } });
  if (error) { alert('Error al enviar magic link: ' + error.message); return; }
  alert('Revisa tu correo y haz clic en el enlace para entrar.');
});

$btnSignout.addEventListener('click', async () => {
  await supabase.auth.signOut();
  location.reload();
});

// Restaurar sesión si existe
initAuth();

async function initAuth() {
  const { data: { session } } = await supabase.auth.getSession();
  if (session?.user) {
    currentUser = session.user;
    onSignedIn();
  } else {
    // Escucha el callback del magic link
    supabase.auth.onAuthStateChange((_event, session) => {
      if (session?.user) {
        currentUser = session.user;
        onSignedIn();
      }
    });
  }
}

function onSignedIn() {
  $whenOut.classList.add('hidden');
  $whenIn.classList.remove('hidden');
  $newTaskSection.classList.remove('hidden');
  $whoami.textContent = currentUser.email;
  loadTasks();
  subscribeRealtime();
}

// ---- CRUD ----
$taskForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const title = $taskInput.value.trim();
  if (!title) return;

  const { error } = await supabase.from('tasks').insert({ title, user_id: currentUser.id });
  if (error) { alert('No se pudo insertar: ' + error.message); return; }
  $taskInput.value = '';
});

$btnRefresh.addEventListener('click', () => loadTasks());
$showDone.addEventListener('change', () => renderTasks(window.__tasks || []));

async function loadTasks() {
  if (!currentUser) return;
  const showDone = $showDone.checked;
  const query = supabase.from('tasks').select('*').eq('user_id', currentUser.id).order('inserted_at', { ascending: false });
  if (!showDone) query.eq('is_done', false);
  const { data, error } = await query;
  if (error) { console.error(error); return; }
  window.__tasks = data || [];
  renderTasks(window.__tasks);
}

function renderTasks(tasks) {
  $taskList.innerHTML = '';
  const showDone = $showDone.checked;
  for (const t of tasks) {
    if (!showDone && t.is_done) continue;
    const li = $taskTpl.content.firstElementChild.cloneNode(true);
    li.dataset.id = t.id;
    if (t.is_done) li.classList.add('done');
    li.querySelector('.task-title').textContent = t.title;
    li.querySelector('.task-date').textContent = new Date(t.inserted_at).toLocaleString();
    const $check = li.querySelector('.task-check');
    $check.checked = t.is_done;
    $check.addEventListener('change', () => toggleDone(t.id, $check.checked));
    li.querySelector('.task-delete').addEventListener('click', () => removeTask(t.id));
    $taskList.appendChild(li);
  }
}

async function toggleDone(id, done) {
  const { error } = await supabase.from('tasks').update({ is_done: done }).eq('id', id).eq('user_id', currentUser.id);
  if (error) alert('No se pudo actualizar: ' + error.message);
}

async function removeTask(id) {
  const yes = confirm('¿Eliminar esta tarea?');
  if (!yes) return;
  const { error } = await supabase.from('tasks').delete().eq('id', id).eq('user_id', currentUser.id);
  if (error) alert('No se pudo eliminar: ' + error.message);
}

// ---- Realtime ----
function subscribeRealtime() {
  // Escucha INSERT/UPDATE/DELETE de tu usuario
  const channel = supabase
    .channel('public:tasks')
    .on('postgres_changes', { event: '*', schema: 'public', table: 'tasks', filter: `user_id=eq.${currentUser.id}` }, payload => {
      // Simplemente vuelve a cargar para mantenerlo claro
      loadTasks();
    })
    .subscribe(status => console.log('Realtime:', status));
}
