import { Link } from "@tanstack/react-router";

function NotFound() {
	return (
		<div className="p-10 text-center">
			<h1 className="text-2xl font-bold">404 - Page Not Found</h1>
			<p>This page doesn’t exist.</p>
			<Link to="/" className="text-blue-600 underline">
				Go to Home
			</Link>
		</div>
	);
}
export default NotFound;
