import { useAuth } from "@clerk/react";
import { Routes, Route } from "react-router";
import PageLoader from "./components/PageLoader";
import Layout from "./components/Layout";
import HomePage from "./pages/HomePage";

function App() {
  const { isLoaded } = useAuth(); //isSignedIn

  if (!isLoaded) return <PageLoader />;
  return (
    <>
      <Layout>
        <Routes>
          <Route path="/" element={<HomePage />} />
        </Routes>
      </Layout>
    </>
  );
}

export default App;
