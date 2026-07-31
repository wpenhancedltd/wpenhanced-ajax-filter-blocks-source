const webpack = require('webpack');
const path = require('path');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const CssMinimizerPlugin = require('css-minimizer-webpack-plugin');
const TerserPlugin = require('terser-webpack-plugin');
const RemoveEmptyScriptsPlugin = require('webpack-remove-empty-scripts');

module.exports = (env, argv) => {
  const isProduction = argv.mode === 'production';

  return {
    mode: isProduction ? 'production' : 'development',
    externals: {
      jquery: 'jQuery',
    },
    entry: {
      'admin': './src/js/admin.js',
      'slick': './src/js/slick.js',
      'carousel-swiper': './src/js/carousel-swiper.js',
      'cpt-admin': './src/js/cpt-admin.js',
      'frontend-general': './src/js/frontend-general.js',
      'import_export': './src/js/import_export.js',
      'divi-filter': './src/js/divi-filter.js',
      'divi-filter-loadmore': './src/js/divi-filter-loadmore.js',
      'divi-loop-filter': './src/js/divi-loop-filter.js',
      'dmach-live-search': './src/js/live-search/index.js',
      'divi-engine-css': './src/css/divi-engine.css',
      'admin-css': './src/css/admin.css',
      'carousel-swiper-css': './src/css/carousel-swiper.css',
      'slick-css': './src/css/slick.css',
      'dmach-live-search-css': './src/css/dmach-live-search.css',
    },
    output: {
      path: path.resolve(__dirname, '.'),
      filename: (pathData) => {
        if (pathData.chunk.name.endsWith('-css')) {
          return 'css/[name].min.js';
        }
        if (pathData.chunk.name === 'divi-filter' || pathData.chunk.name === 'divi-filter-loadmore') {
          return 'js/[name].min.js';
        }
        return 'js/[name].min.js';
      },
    },
    module: {
      rules: [
        {
          test: /\.(woff2?|eot|ttf|otf)$/i,
          type: 'asset/resource',
          generator: {
            filename: 'css/fonts/[hash][ext][query]',
          },
        },
        {
          test: /\.(gif|png|jpe?g|svg)$/i,
          type: 'asset/resource',
          generator: {
            filename: 'css/[hash][ext][query]',
          },
        },
        {
          test: /\.css$/,
          use: [
            MiniCssExtractPlugin.loader,
            'css-loader',
          ],
        },
      ],
    },
    plugins: [
    new webpack.BannerPlugin({ banner: 'Swiper 12.1.2 | https://swiperjs.com', raw: true, include: /carousel-swiper/ }),
      new RemoveEmptyScriptsPlugin(),
      new MiniCssExtractPlugin({
        filename: (pathData) => {
          const name = pathData.chunk.name;
          if (name === 'divi-engine-css') return 'css/divi-engine.min.css';
          if (name === 'admin-css') return 'css/admin.min.css';
          if (name === 'carousel-swiper-css') return 'css/carousel-swiper.min.css';
          if (name === 'dmach-live-search-css') return 'css/dmach-live-search.min.css';
          if (name === 'carousel-css') return 'css/carousel.min.css';
          return 'css/[name].min.css';
        },
      }),
    ],
    optimization: {
      minimize: isProduction,
      minimizer: [
        new TerserPlugin({
          terserOptions: {
            format: {
              comments: false,
            },
          },
          extractComments: false,
        }),
        new CssMinimizerPlugin(),
      ],
    },
    devtool: isProduction ? false : 'source-map',
    stats: {
      colors: true,
      modules: false,
      children: false,
    },
  };
};
