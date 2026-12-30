# Adds a content hash to asset URLs, so browsers fetch a file again after it changed.
require 'digest/md5'

module Jekyll
  module CacheBust
    def bust_file_cache(url)
      "#{url}?#{digest([url[url.index('assets/')..]])}"
    end

    # main.css is compiled from several Sass files
    def bust_css_cache(url)
      "#{url}?#{digest(['_config.yml', 'assets/css/main.scss', *Dir['_sass/**/*.scss'].sort])}"
    end

    private

    def digest(files)
      source = @context.registers[:site].source
      Digest::MD5.hexdigest(files.map { |file| File.binread(File.join(source, file)) }.join)
    end
  end
end

Liquid::Template.register_filter(Jekyll::CacheBust)
