import { Suspense, use, useState, useEffect } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css'

interface Book {
    id:number;
    title:string;
    author:string;
    year:number;
    category:string;
    isAvailable:boolean;
    rating:number;
    coverColor:string;
}

const BACKEND_URL = 'http://localhost:3000/books';

async function getBooks() {
    return await (await fetch(BACKEND_URL)).json() as Book[];
}

async function postBook(data: Exclude<Book, 'id'>) {
    return await fetch(BACKEND_URL, {
        method: 'POST',
        body: JSON.stringify(data),
        headers: {
            'Content-Type': 'Application/json'
        }
    })
}

function Loading() {
    return <h1>LOADING DATA...</h1>;
}

function BookCard(props: Book & {rerender: () => void}) {
    const [title, setTitle] = useState(props.title);
    return <section className="card">
        <div className="card-body">
        <input className="card-title" value={title} onChange={e => setTitle(e.target.value)}/>
        <div className="container">
        </div>
        <button>save</button>
        </div>
        </section>
}


function Books({promise, rerender}: {promise: Promise<Book[]>, rerender: () => void}) {
    const books = use(promise);
    return <div className="container">
        <div className="row">
        <div className="col">
        {books.length ? books.map(x => <BookCard key={x.id} {...x} rerender={rerender} />) : <h1>no books</h1>}
        </div>
        </div>
        <div className="row">
        <div className="container">
        <form onSubmit={e => {
            e.preventDefault();
            const data = new FormData(e.target);
            const body = Object.fromEntries(data.entries())
            postBook(body).then(e.target.reset()).then(rerender);
        }}>
        <label className="form-label">title</label>
        <input className="form-control" type="text" name="title" required />
        <label className="form-label">author</label>
        <input className="form-control" type="text" name="author" required />
        <label className="form-label">year</label>
        <input className="form-control" type="number" name="year" required min="0" />
        <label className="form-label">category</label>
        <input className="form-control" type="text" name="category" required />
        <label className="form-label">is available</label>
        <input className="form-check" type="checkbox" name="isAvailable" />
        <label className="form-label">rating</label>
        <input className="form-control" type="number" name="rating" required />
        <label className="form-label">cover color</label>
        <input className="form-control" type="color" name="coverColor" required />
        <input className="form-control" type="submit"/>
        </form>
        </div>
        </div>
        </div>
}

export default function App() {
    const nextState = () => setState(setPromise(getBooks()));
    const [promise, setPromise] = useState(getBooks());
    return <Suspense fallback={<Loading />}><Books promise={promise} rerender={nextState}/></Suspense>
}
