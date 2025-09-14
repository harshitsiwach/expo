import { supabase } from '../../../utils/supabase';

export async function POST() {
  try {
    console.log('Starting price update process...');

    // 1. Fetch current prices from the /api/tokens endpoint
    const cryptoResponse = await fetch(`${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/api/tokens`, {
      headers: {
        'User-Agent': 'CryptoTracker-ScoreUpdater/1.0'
      }
    });
    
    if (!cryptoResponse.ok) {
      throw new Error(`Failed to fetch crypto prices: ${cryptoResponse.status}`);
    }
    
    const cryptoResult = await cryptoResponse.json();
    
    if (!cryptoResult.success) {
      throw new Error('Token API returned error');
    }

    console.log(`Fetched ${cryptoResult.data.length} token prices`);

    // 2. Update current prices in database
    let updatedCount = 0;
    let errors = [];

    for (const token of cryptoResult.data) {
      try {
        const { error } = await supabase
          .from('current_token_prices')
          .upsert({
            token_symbol: token.symbol,
            current_price: token.price,
            last_updated: new Date().toISOString()
          }, {
            onConflict: 'token_symbol'
          });
        
        if (error) {
          errors.push(`${token.symbol}: ${error.message}`);
        } else {
          updatedCount++;
        }
      } catch (err) {
        errors.push(`${token.symbol}: ${err.message}`);
      }
    }

    console.log(`Updated ${updatedCount} prices, ${errors.length} errors`);
    if (errors.length > 0) {
      console.error('Errors updating prices:', errors);
    }

    // 3. Update last update timestamp in a metadata table (optional)
    await supabase
      .from('system_metadata')
      .upsert({
        key: 'last_price_update',
        value: new Date().toISOString(),
        updated_at: new Date().toISOString()
      }, {
        onConflict: 'key'
      });

    return Response.json({
      success: true,
      message: 'Prices updated successfully',
      updated_count: updatedCount,
      total_tokens: cryptoResult.data.length,
      errors: errors.length > 0 ? errors : null,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error updating scores:', error);
    return Response.json({
      success: false,
      message: 'Failed to update scores',
      error: error.message,
      timestamp: new Date().toISOString()
    }, { status: 500 });
  }
}

// GET endpoint to check last update time
export async function GET() {
  try {
    const { data, error } = await supabase
      .from('system_metadata')
      .select('value')
      .eq('key', 'last_price_update')
      .single();

    if (error && error.code !== 'PGRST116') {
      throw error;
    }

    return Response.json({
      success: true,
      last_update: data?.value || null,
      timestamp: new Date().toISOString()
    });
  } catch (error) {
    return Response.json({
      success: false,
      error: error.message
    }, { status: 500 });
  }
}