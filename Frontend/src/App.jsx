import {
  Show,
  SignInButton,
  SignUpButton,
  useAuth,
  UserButton,
} from "@clerk/react";
import PageLoader from "./components/PageLoader";
import Layout from "./components/Layout";

function App() {
  const { isLoaded } = useAuth(); //isSignedIn

  if (!isLoaded) return <PageLoader />;
  return (
    <>
      <Layout>
        <header>
          <Show when="signed-out">
            <SignInButton />
            <SignUpButton />
          </Show>
          <Show when="signed-in">
            <UserButton />
          </Show>
        </header>

        <p className="text-red-500 text-4l bg-blue-500 inline">click me</p>
        <button className="btn btn-primary">click me</button>
      </Layout>
    </>
  );
}

export default App;
