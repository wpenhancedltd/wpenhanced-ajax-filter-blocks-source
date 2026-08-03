<?php 

// if accessed directly, exit
if ( ! defined( 'ABSPATH' ) ) {
  exit;
}

if ( ! function_exists( 'onload_taxonomy_query' ) ) {

function onload_taxonomy_query($onload_tax_choose, $onload_taxomony) {
    
    $tax_query = array( 'relation' => 'AND' );
    $onload_taxomony = !is_array($onload_taxomony)?explode(',', $onload_taxomony):$onload_taxomony;
    if($onload_taxomony && count($onload_taxomony) > 0){
        $tax_query = array(
            'taxonomy'  => $onload_tax_choose,
            'field'     => 'slug',
            'terms'     => $onload_taxomony,
            'operator' => 'IN'
        );
    }
    return $tax_query;

}

}
