import "./App.css";
import { Loading } from "solid-js";
import { Router } from "./router";
import Navbar from "./_components/Navbar";
import Footer from "./_components/Footer";

function App() {
  return (
    <Router>
      {(props) => (
        <div class="min-h-screen bg-slate-50 flex flex-col font-sans">
          <Navbar />
          <main class="grow">
            <Loading fallback={<div class="p-8 text-center">Loading…</div>}>
              {props.children}
            </Loading>
          </main>
          <Footer />
        </div>
      )}
    </Router>
  );
}

export default App;
