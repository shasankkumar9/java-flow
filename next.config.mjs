/** @type {import('next').NextConfig} */
export default {
  // the interview bank moved into the Frontend page; #question links keep working
  redirects: async () => [{ source: "/interview", destination: "/frontend", permanent: false }],
};
