LANDMARK MODERN: V3 (layout inspired by hifocuscctv.com)

Replaced files: src/App.jsx, src/App.css. Everything else is unchanged.
Still connected to the Django backend: /api/site/ (project gallery) and /api/enquiries/ (enquiry form).

RUN
  npm install
  npm run dev        (open http://localhost:5173, with the Django backend running on port 8000)

WHERE TO EDIT
  Contact details, images, solutions, industries, process steps: top of src/App.jsx
  Hero slides: the SLIDES list in src/App.jsx
  Colours and fonts: the first lines of src/App.css (.site and .site[data-theme="dark"])
