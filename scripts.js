function generateNumber() {
    const minInput = document.querySelector('.input-min');
    const maxInput = document.querySelector('.input-max');
    const resultElement = document.querySelector('.result');

    const min = Math.ceil(Number(minInput.value));
    const max = Math.floor(Number(maxInput.value));

    if (minInput.value === '' || maxInput.value === '' || min > max) {
        resultElement.textContent = 'Informe um intervalo válido.';
        return;
    }

    const result = Math.floor(Math.random() * (max - min + 1)) + min;
    resultElement.textContent = `Número sorteado: ${result}`;
}

const commitList = document.querySelector('#commit-list');
const commitStatus = document.querySelector('#commit-status');
const loadMoreCommitsButton = document.querySelector('#load-more-commits');
const commitsApiUrl = 'https://api.github.com/repos/leocvt-sudo/Projeto-Random/commits';
let commitPage = 1;
let hasMoreCommits = true;
let isLoadingCommits = false;

function createCommitCard(commit) {
    const item = document.createElement('li');
    item.className = 'commit-card';

    const marker = document.createElement('span');
    marker.className = 'commit-marker';
    marker.setAttribute('aria-hidden', 'true');

    const content = document.createElement('div');
    content.className = 'commit-content';

    const header = document.createElement('div');
    header.className = 'commit-meta';

    const author = document.createElement('span');
    author.className = 'commit-author';
    author.textContent = commit.author?.login || commit.commit.author?.name || 'Autor desconhecido';

    const hash = document.createElement('a');
    hash.className = 'commit-hash';
    hash.href = commit.html_url;
    hash.target = '_blank';
    hash.rel = 'noopener noreferrer';
    hash.textContent = commit.sha.slice(0, 7);
    hash.setAttribute('aria-label', `Abrir commit ${commit.sha.slice(0, 7)} no GitHub`);

    const message = document.createElement('a');
    message.className = 'commit-message';
    message.href = commit.html_url;
    message.target = '_blank';
    message.rel = 'noopener noreferrer';
    message.textContent = commit.commit.message.split('\n')[0] || 'Commit sem mensagem';

    const date = document.createElement('time');
    date.className = 'commit-date';
    const commitDate = commit.commit.author?.date;
    if (commitDate) {
        date.dateTime = commitDate;
        date.textContent = new Intl.DateTimeFormat('pt-BR', {
            dateStyle: 'medium',
            timeStyle: 'short'
        }).format(new Date(commitDate));
    } else {
        date.textContent = 'Data indisponível';
    }

    header.append(author, hash);
    content.append(header, message, date);
    item.append(marker, content);
    return item;
}

async function loadCommits() {
    if (isLoadingCommits || !hasMoreCommits) {
        return;
    }

    isLoadingCommits = true;
    loadMoreCommitsButton.disabled = true;
    loadMoreCommitsButton.textContent = 'Carregando...';
    commitStatus.textContent = 'Buscando commits no GitHub...';

    try {
        const response = await fetch(`${commitsApiUrl}?per_page=30&page=${commitPage}`, {
            headers: { Accept: 'application/vnd.github+json' }
        });

        if (!response.ok) {
            throw new Error(`O GitHub respondeu com o status ${response.status}.`);
        }

        const commits = await response.json();
        if (!Array.isArray(commits)) {
            throw new Error('O GitHub retornou uma resposta inesperada.');
        }

        commits.forEach(commit => commitList.append(createCommitCard(commit)));
        commitPage += 1;
        hasMoreCommits = /rel="next"/.test(response.headers.get('Link') || '');

        if (commitList.children.length === 0) {
            commitStatus.textContent = 'Ainda não há commits para mostrar.';
        } else {
            commitStatus.textContent = `${commitList.children.length} commit(s) carregado(s).`;
        }

        loadMoreCommitsButton.hidden = !hasMoreCommits;
        loadMoreCommitsButton.textContent = 'Carregar mais commits';
    } catch (error) {
        console.error('Não foi possível carregar o histórico de commits:', error);
        commitStatus.textContent = `Não foi possível carregar os commits. ${error.message}`;
        loadMoreCommitsButton.hidden = false;
        loadMoreCommitsButton.textContent = 'Tentar novamente';
    } finally {
        isLoadingCommits = false;
        loadMoreCommitsButton.disabled = false;
    }
}

loadMoreCommitsButton.addEventListener('click', loadCommits);
loadCommits();