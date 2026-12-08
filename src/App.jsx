import { useNavigate } from "react-router-dom";
import AppRouter from "./routes/AppRouter";
import useAuth from "./hooks/useAuth";
import { useState } from "react";
import CountDisplay from "./components/CountDisplay";

function App() {
  const [count , setCount] = useState(0) ;
  function handleClick () {
    setCount (count+1) ;
  }

  
  const { isLoading, restoreError, logout } = useAuth();
  const navigate = useNavigate();

  function handleRetry() {
    window.location.reload();
  }

  function handleReturnToLogin() {
    logout();
    navigate("/login", { replace: true });
  }
  

  if (isLoading) {
    return (
      <main>
        <p role="status">Vérification de votre session...</p>
      </main>
    );
  }

  if (restoreError !== "") {
    return (
      <main>
        <p role="alert">{restoreError}</p>

        <button type="button" onClick={handleRetry}>
          Réessayer
        </button>

        <button type="button" onClick={handleReturnToLogin}>
          Revenir à la connexion
        </button>
      </main>
    );
  }






  return (
  <>
    <button type="button" onClick={handleClick}>
      Ajouter 1
      </button>
    <CountDisplay count={count}/>

     <AppRouter />;
  </>
);

  
}



export default App;