jQuery(document).ready(function ($) {

    $( ".dmach_submit" ).click(function(e) {
        e.preventDefault();

        if ( $('#post_type').val() === 'dmach_tax' ) {
            var post_title = jQuery('input[name="post_title"]').val();

            if (post_title === "") {
                alert("Please add a name for your custom taxxonomy");
                return;
            }

            if ( jQuery('#divi-machine_dmach_tax_slug').val() === "taxonomy") {
                alert('It is a good idea to change the post slug to a unique name for your taxonomy. Something like "brands" or "actors".');
                return;
            }

        } else if ( $('#post_type').val() === 'dmach_post' ) {
            var post_title = jQuery('input[name="post_title"]').val();

            if (post_title === "") {
                alert("Please add a name for your custom post");
                return;
            }

            if ( jQuery('#divi-machine_dmach_post_type_key').val() === 'post_type' ) {
                alert('It is a good idea to change the post slug to a unique name for your post. Something like "cars" or "houses".');
                return;
            }
        }

        $( "#publish" ).click();
    });

});
