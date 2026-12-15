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