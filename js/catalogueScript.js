async function request(path, options = {}){
    const baseUrl = "http://localhost:3000"
    const controller = new AbortController()
    const config = {
        method: 'GET',
        ...options,
        headers: {
            'Content-Type' : 'application/json',
            ...options.headers
        },
        signal: controller.signal
    }
    if(config.body && typeof config.body === 'object'){
        config.body = JSON.stringify(config.body)
    }
    const timeout = setTimeout(() => {
        controller.abort()
    }, 8000)
    try{
        // if(!navigator.onLine){
        //     throw{
        //         type: "offline", 
        //         status: null,
        //         message: "there is no internet connection"
        //     }
        // }
        const response = await fetch(`${baseUrl}${path}`, config)
        if(!response.ok){
            throw {
                type: "http", 
                status: response.status,
                message: "an http error occured"
            }
        }

        return await response.json()
    }
    catch(error){
        if(error instanceof TypeError){
            throw{
                type: "network",
                status: null,
                message: "Network error"
            }
        }
        if(error instanceof SyntaxError){
            throw{
                type: 'parse',
                status: null,
                message: "invalide JSON response"
            }
        }
        if(error.name === "AbortError"){
            throw{
                type: 'timeout',
                status: null,
                message: "timeout Error"
            }

        }
        console.error(error)
        throw error
    }
    finally{
        clearTimeout(timeout)
    }

}
const renderArea = document.getElementById("articlesArea");
async function render(path, options = {}){
    const data = await request(path, options)
    renderArea.replaceChildren()
    data.forEach(article => {
        const card = document.createElement("div")
        const titre = document.createElement('h3')
        const id = document.createElement('p')
        const description = document.createElement('p')
        const prix = document.createElement('p')
        const statut = document.createElement('p')
        const date = document.createElement('p')
        const divBtns = document.createElement('div')
        const modifyBtn = document.createElement("button")
        const deleteBtn = document.createElement("button")
        titre.classList.add("titreArticle")
        description.classList.add("descriptionArticle")
        prix.classList.add("prixArticle")
        statut.classList.add("statutArticle")
        date.className = "dateArticle"
        id.classList.add("hide", "idArticle")
        modifyBtn.textContent = "modifier"
        deleteBtn.textContent = "supprimer"
        modifyBtn.classList.add("modifyBtn")
        deleteBtn.classList.add("deleteBtn")
        divBtns.append(modifyBtn, deleteBtn)
        titre.textContent = `${article.titre}`
        id.textContent = article.id
        description.textContent = `description: ${article.description}`
        prix.textContent = `Prix: ${article.prix} DH`
        statut.textContent = article.statut
        date.textContent = article.date
        card.append(titre, description, prix, statut, date, divBtns, id)
        card.className = "card"
        renderArea.appendChild(card)
    })
}
render("/articles")
//search part
const searchBar = document.getElementById("searchBar")
searchBar.addEventListener('input', function(){
    render(`/articles?titre:contains=${searchBar.value}`)
})
//Filtre part
const filtreBtn = document.getElementById("filterBtn")
const moduleFilter = document.getElementById("filterDialogue")
filtreBtn.addEventListener("click", () => {
    moduleFilter.showModal()
    
})
const annulerBtn = document.getElementById("annulerBtn")
annulerBtn.addEventListener('click', () => {
    moduleFilter.close()
})
const confirmerBtn = document.getElementById("confirmerBtn");
confirmerBtn.addEventListener('click', function(){
    const triType = document.getElementById("Tri")
    const order = document.getElementById("direction")
    const statut = document.getElementById("statut")
    moduleFilter.close()
    render(`/articles?_sort=${order.value}${triType.value}&statut:contains=${statut.value}`)
})
//us-03
const ajouterBtn = document.getElementById("ajouterBtn")
const annulerBtnForm = document.getElementById("annulerBtnForm")
const dialogForm = document.getElementById("dialogForm");
const articlesForm = document.getElementById("articleForm")
let id = 6; 
const inputTitre = document.getElementById("inputTitre")
const inputDescription = document.getElementById("inputDescription")
const inputPrix = document.getElementById("inputPrix")
const inputStatut = document.getElementById("inputStatut")
const inputDate = document.getElementById("inputDate")
articlesForm.addEventListener('submit', (e) => {
    e.preventDefault()
    const errTitre = document.getElementById("errTitre")
    const errDescription = document.getElementById("errDescription")
    const errPrix = document.getElementById("errPrix")
    const errStatut = document.getElementById("errStatut")
    const errDate = document.getElementById("errDate")
    let isValid = true;
    if(inputTitre.value.trim() == "" || inputTitre.value.trim().length < 3 || inputTitre.value.trim().length > 80){
        errTitre.classList.remove("hide")
        inputTitre.value = ""
        isValid = false;
    }
    else{
        errTitre.classList.add("hide")
    }
    if(inputDescription.value.trim() == "" || inputDescription.value.trim().length < 10){
        errDescription.classList.remove("hide")
        inputDescription.value = ""
        isValid = false;
    }
    else{
        errDescription.classList.add("hide")
    }
    if(inputPrix.value < 0 || inputPrix.value == ""){
        errPrix.classList.remove("hide")
        inputPrix.value = ""
        isValid = false
    }
    else{
        errPrix.classList.add("hide")
    }
    if(inputStatut.value != "disponible" && inputStatut.value != "reserve" && inputStatut.value != "vendu"){
        errStatut.classList.remove('hide')
        inputStatut.value = ""
        isValid = false;
    }
    else{
        errStatut.classList.add("hide")
    }
    if(inputDate.value == ""){
        errDate.classList.remove('hide')
        isValid = false
    }
    else{
        errDate.classList.add('hide')
    }
    if(isValid){
        request("/articles", {
            method : 'POST',
            body:{
                id: id++,
                titre: inputTitre.value,
                description: inputDescription.value,
                prix: inputPrix.value,
                statut: inputStatut.value,
                date: inputDate.value
            }
        })
        dialogForm.close()
    }
})
ajouterBtn.addEventListener('click', function(){
    dialogForm.showModal()
    submitBtn.textContent = "ajouter"
})
annulerBtnForm.addEventListener("click", function(){
    dialogForm.close()
})
//us-04
const submitBtn = document.getElementById("submitBtn")
let idArticle;
renderArea.addEventListener('click', (event) => {
    if(event.target.tagName === 'BUTTON'){
        let parent = event.target.closest('div').parentElement
        idArticle = parent.querySelector(".idArticle").textContent
        if(event.target.textContent == "modifier"){
            inputTitre.value = parent.querySelector(".titreArticle").textContent 
            inputDescription.value = parent.querySelector(".descriptionArticle").textContent.slice(13)
            inputPrix.value = parent.querySelector(".prixArticle").textContent.slice(6, -3)
            inputStatut.value = parent.querySelector(".statutArticle").textContent
            inputDate.value = parent.querySelector(".dateArticle").textContent
            submitBtn.textContent = "Modifier"
            parent.querySelector("div .modifyBtn").textContent = "Modify"
            dialogForm.showModal()
        }
        if(event.target.textContent == "supprimer"){
            request(`/articles/${idArticle}`, {
                method: 'DELETE'
            })
        }   
    }
})
submitBtn.addEventListener('click', (e) => {
    e.preventDefault()
    if(submitBtn.textContent === "Modifier"){
        console.log("its modifying")
        request(`/articles/${idArticle}`, {
            method: 'PUT',
            body: {
                titre: inputTitre.value,
                description: inputDescription.value,
                prix: inputPrix.value,
                statut: inputStatut.value,
                date: inputDate.value
            }
        })
    }
})

