const path = require('path');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const CssMinimizerPlugin = require('css-minimizer-webpack-plugin');
const TerserPlugin = require('terser-webpack-plugin');
const RemoveEmptyScriptsPlugin = require('webpack-remove-empty-scripts');

module.exports = (env, argv) => {
  const isProduction = argv.mode === 'production';

  return {
    mode: isProduction ? 'production' : 'development',
    entry: {
      'divi-filter': './src/js/divi-filter.js',
      'divi-filter-loadmore': './src/js/divi-filter-loadmore.js',
      'divi-loop-filter': './src/js/divi-loop-filter.js',
      'divi-engine': './src/js/divi-engine.js',
      'divi-engine-css': './src/css/divi-engine.css',
      'admin-css': './src/css/admin.css',
      'template-picker-modal-css': './src/css/template-picker-modal.css',
    },
    output: {
      path: path.resolve(__dirname, '.'),
      filename: (pathData) => {
        if (pathData.chunk.name.endsWith('-css')) {
          return 'css/[name].min.js'; // This will be removed by MiniCssExtractPlugin
        }
        return 'js/[name].min.js';
      },
    },
    module: {
      rules: [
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
      new RemoveEmptyScriptsPlugin(),
      new MiniCssExtractPlugin({
        filename: (pathData) => {
          if (pathData.chunk.name === 'divi-engine-css') {
            return 'css/divi-engine.min.css';
          }
          if (pathData.chunk.name === 'admin-css') {
            return 'css/admin.min.css';
          }
          if (pathData.chunk.name === 'template-picker-modal-css') {
            return 'css/template-picker-modal.min.css';
          }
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
