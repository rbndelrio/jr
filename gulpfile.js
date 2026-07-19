const { src, dest, watch, series } = require('gulp')
const pug = require('gulp-pug')
const sass = require('gulp-sass')(require('sass'))

const bs = require('browser-sync').create()

const fs = require('fs')
const helper = require('./assets/helper.js')

const yaml = require('js-yaml')

function css () {
  return src('./assets/styles.scss')
    .pipe(sass())
    .pipe(dest('./assets'))
}

function yamlToJson (cb) {
  const resume = yaml.load(fs.readFileSync('./resume.yml', 'utf-8'))
  fs.writeFileSync('./resume.json', JSON.stringify(resume, null, 2))
  cb() // Signal completion through callback
}

function html () {
  const resume = JSON.parse(fs.readFileSync('./resume.json', 'utf-8'))

  return src('./assets/template.pug')
    .pipe(pug({ data: { resume, helper } }))
    .pipe(dest('./public'))
}

function serve () {
  bs.init({
    server: {
      baseDir: './public',
      index: 'template.html'
    },
    ui: false,
    open: false
  })

  watch('./resume.yml', series(yamlToJson, html))
  watch('./assets/**/*.scss', series(css, html))
  watch(['./assets/**/*.pug'], html)
  bs.watch('./public/*.html').on('change', bs.reload)
}

exports.css = css
exports.yamlToJson = yamlToJson
exports.html = html
exports.serve = serve
exports.default = series(yamlToJson, css, html, serve)
