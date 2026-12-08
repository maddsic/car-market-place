import { ActionFunctionArgs, LoaderFunctionArgs } from "@remix-run/node";
import { redirect, useActionData, useLoaderData } from "@remix-run/react";
import SignIn from "~/components/auth/signin";
import SignUp from "~/components/auth/signup";
import { handleSignIn, handleSignUp } from "~/utils/authHandler";
import { getAuthToken } from "~/utils/authHelpers";
import { verifyJwtToken } from "~/utils/jwt.server";
import type jwt from "jsonwebtoken";

interface AuthTokenPayload extends jwt.JwtPayload {
  userId: string;
  email: string;
  role: "admin" | "agent" | "user";
}


const AuthRoute = () => {
  const { authRoute, message } = useLoaderData<typeof loader>();
  const actionData = useActionData<typeof action>();

  return (
    <div className="auth-container">
      {/* Display the message if it exists */}
      {message && (
        <div className="bg-blue-100 border border-blue-400 text-blue-700 px-4 py-3 rounded relative mb-4">
          {message}
        </div>
      )}
      {authRoute === "login" ? (
        <SignIn actionData={actionData ?? {}} />
      ) : (
        <SignUp actionData={actionData} />
      )}
    </div>
  );
};

export default AuthRoute;

// Only allows redirects to pages inside your own site
function safeRedirect(to: string | null, fallback: string) {
  if (!to?.startsWith("/")) return fallback;
  const url = new URL(to, "http://local");
  if (url.origin !== "http://local" || url.pathname.startsWith("//")) return fallback;
  return url.pathname + url.search;
}

// LOADER: runs when the login or signup page loads
export const loader = async ({ request, params }: LoaderFunctionArgs) => {
  const url = new URL(request.url);
  const redirectTo = url.searchParams.get("redirectTo");

  // Already logged in? Go to the page they wanted
  const token = getAuthToken(request);
  const user = token ? (verifyJwtToken(token) as AuthTokenPayload | null) : null;

  if (user) {
    const home =
      user.role === "agent" || user.role === "admin" ? "/dashboard" : `/profile/${user.userId}`;
    return redirect(safeRedirect(redirectTo, home));
  }

  // Not logged in: show the login or signup page
  const authRoute = params.authRoute;
  if (authRoute !== "signup" && authRoute !== "login") {
    throw new Response("Page Not Found", { status: 404 });
  }

  return { authRoute, message: url.searchParams.get("message") };
};

// ACTION: runs when the form is submitted
export const action = async ({ request, params }: ActionFunctionArgs) => {
  const { authRoute } = params;
  const formData = await request.formData();

  if (authRoute === "signup") {
    return (await handleSignUp(formData)) ?? {};
  }

  if (authRoute === "login") {
    const result = (await handleSignIn(formData)) ?? {};
    const redirectTo = new URL(request.url).searchParams.get("redirectTo");

    // Change where login sends the user, keeping the cookie
    if (redirectTo && result instanceof Response && result.headers.has("Location")) {
      result.headers.set("Location", safeRedirect(redirectTo, "/dashboard"));
    }

    return result;
  }

  return {};
};
