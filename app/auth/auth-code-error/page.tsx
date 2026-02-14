export default function AuthCodeError() {
    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50">
            <div className="max-w-md w-full mx-4 bg-white rounded-lg shadow p-8 text-center space-y-4">
                <h1 className="text-2xl font-bold text-red-600">Authentication Error</h1>
                <p className="text-gray-600">
                    There was a problem signing you in. Please try again.
                </p>
                <a
                    href="/login"
                    className="inline-block bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition"
                >
                    Back to Login
                </a>
            </div>
        </div>
    )
}
