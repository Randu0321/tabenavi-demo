# Fire-cooking MP4 replacement

The included `client/public/images/hero-motion.mp4` is the earlier food-motion video, **not genuine fire-cooking 3D footage**. The home hero is now full-width with no small video box.

To use your desired cinematic fire-cooking MP4, place your licensed video at `client/public/images/hero-motion.mp4` (same filename), then restart `npm run dev` and hard-refresh the browser. Keep video H.264 MP4, muted autoplay compatible, ideally 1920x1080 landscape.

The reviews endpoint now joins the SQLite users table to return reviewerName from the account profile. Existing reviews with no profile name show TABENAVI member. Real names are publicly visible; use only names users consent to display.
